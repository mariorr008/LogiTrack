import { state, root, pageHeading, table, pill } from "../shared.js";

// GESTIÓN DE USUARIOS

async function renderUsers() {
  const data = await API.pendingEmployees();
  state.cache.usuarios = data;

  const rows = data.map(user => `
    <tr>
      <td class="table-id">${escapeHtml(user.id)}</td>
      <td><strong>${escapeHtml(user.nombre)}</strong></td>
      <td>${escapeHtml(user.correo)}</td>
      <td>${escapeHtml(user.telefono)}</td>
      <td>${escapeHtml(user.cedula)}</td>
      <td>${pill(user.estado)}</td>
      <td>
        <button
          class="btn btn-sm btn-primary"
          data-action="activate"
          data-id="${escapeHtml(user.id)}">
          <i class="bi bi-check-circle me-1"></i>Activar
        </button>
      </td>
    </tr>
  `);

  root.innerHTML = `
    ${pageHeading(
      "ADMINISTRACIÓN",
      "Gestión de usuarios",
      "Consulta las solicitudes de registro y activa las cuentas de los empleados."
    )}

    <div class="mini-stats">
      <div>
        <span>Usuarios pendientes</span>
        <strong>${data.length}</strong>
      </div>
    </div>

    <section class="panel-card">
      <div class="panel-heading">
        <div>
          <h3>Solicitudes de registro</h3>
          <p>Empleados que esperan activación para acceder al sistema.</p>
        </div>

        <button class="btn btn-sm btn-outline-primary" onclick="navigate('usuarios')">
          <i class="bi bi-arrow-clockwise me-1"></i>Actualizar
        </button>
      </div>

      ${table(
        ["ID", "Nombre", "Correo", "Teléfono", "Cédula", "Estado", "Acciones"],
        rows,
        "No hay empleados pendientes de activación."
      )}
    </section>
  `;

  root.querySelectorAll('[data-action="activate"]').forEach(button => {
    button.addEventListener("click", async () => {
      const id = Number(button.dataset.id);
      const user = data.find(item => Number(item.id) === id);

      if (!user) return;

      const confirmed = confirm(
        `¿Deseas activar la cuenta de ${user.nombre}?`
      );

      if (!confirmed) return;

      button.disabled = true;

      try {
        await API.activateEmployee(id);

        showAlert(
          `La cuenta de ${user.nombre} fue activada correctamente.`,
          "success"
        );

        await renderUsers();

      } catch (error) {
        showAlert(error.message, "danger");
        button.disabled = false;
      }
    });
  });
}

export { renderUsers };
