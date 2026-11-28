import { state, root, pageHeading, table, pill } from "../shared.js";

const acciones = {
  aprobar: {
    texto: "Aprobar", clase: "primary", enviar: id => API.activateEmployee(id),
    confirmar: nombre => `¿Aprobar la solicitud de ${nombre} y darle acceso?`
  },
  rechazar: {
    texto: "Rechazar", clase: "outline-danger", enviar: id => API.rejectEmployee(id),
    confirmar: nombre => `¿Rechazar la solicitud de ${nombre}? Se eliminará su registro y tendrá que inscribirse de nuevo.`
  },
  desactivar: {
    texto: "Desactivar", clase: "outline-danger", enviar: id => API.deactivateEmployee(id),
    confirmar: nombre => `¿Desactivar a ${nombre}? Perderá el acceso y se conservará su historial.`
  },
  reactivar: {
    texto: "Reactivar", clase: "outline-primary", enviar: id => API.reactivateEmployee(id),
    confirmar: nombre => `¿Restablecer el acceso de ${nombre} con su cuenta actual?`
  }
};

function fila(empleado) {
  const porEstado = { PENDIENTE: ["aprobar", "rechazar"], ACTIVO: ["desactivar"], INACTIVO: ["reactivar"] };
  const botones = porEstado[empleado.estado].map(key => {
    const accion = acciones[key];
    return `<button class="btn btn-sm btn-${accion.clase}" data-accion="${key}">${accion.texto}</button>`;
  }).join(" ");
  return `<tr data-empleado="${Number(empleado.id)}">
    <td><strong>${escapeHtml(empleado.nombre)}</strong><small class="d-block text-muted">${escapeHtml(empleado.correo)}</small></td>
    <td>${escapeHtml(empleado.telefono)}</td><td>${escapeHtml(empleado.cedula)}</td>
    <td>${pill(empleado.estado)}</td><td>${botones}</td></tr>`;
}

export async function renderUsers() {
  const empleados = await API.employees();
  if (state.view !== "usuarios") return;
  const pendientes = empleados.filter(e => e.estado === "PENDIENTE");
  const aprobados = empleados.filter(e => e.estado !== "PENDIENTE");
  const columnas = ["Empleado", "Teléfono", "Cédula", "Estado", "Acciones"];
  root.innerHTML = `
    ${pageHeading("ADMINISTRACIÓN", "Gestión de usuarios", "Revisa solicitudes y administra el acceso de los empleados.")}
    <div class="mini-stats">
      <div><span>Pendientes</span><strong>${pendientes.length}</strong></div>
      <div><span>Activos</span><strong>${aprobados.filter(e => e.estado === "ACTIVO").length}</strong></div>
      <div><span>Inactivos</span><strong>${aprobados.filter(e => e.estado === "INACTIVO").length}</strong></div>
    </div>
    <section class="panel-card">
      <div class="panel-heading"><h3>Solicitudes pendientes</h3></div>
      ${table(columnas, pendientes.map(fila), "No hay solicitudes por revisar.")}
    </section>
    <section class="panel-card mt-4">
      <div class="panel-heading"><h3>Cuentas de empleados</h3></div>
      ${table(columnas, aprobados.map(fila), "Todavía no hay cuentas aprobadas.")}
    </section>`;
  root.querySelectorAll("[data-empleado]").forEach(row => {
    row.addEventListener("click", async event => {
      const button = event.target.closest("[data-accion]");
      if (!button) return;
      const empleado = empleados.find(e => e.id === Number(row.dataset.empleado));
      const accion = acciones[button.dataset.accion];
      if (!confirm(accion.confirmar(empleado.nombre))) return;
      const botones = row.querySelectorAll("button");
      botones.forEach(b => b.disabled = true);
      try {
        await accion.enviar(empleado.id);
        if (state.view === "usuarios") await renderUsers();
      } catch (error) {
        showAlert(error.message, "danger");
      } finally {
        botones.forEach(b => b.disabled = false);
      }
    });
  });
}
