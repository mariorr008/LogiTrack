import { state, root, pageHeading, formatDate, table, pill } from "../shared.js";

// DASHBOARD

async function renderDashboard() {
  const [bodegas, productos, inventarios, movimientos] = await Promise.all([
    API.list("bodegas"),
    API.list("productos"),
    API.list("inventarios"),
    API.list("movimientos")
  ]);

  if (state.view !== "dashboard") return;
  const lowStock = inventarios.filter(item => item.stock < 10 && item.estado !== "INACTIVO")
    .sort((a, b) => a.stock - b.stock);
  const balances = new Map();
  for (const item of inventarios) {
    balances.set(item.bodegaId, (balances.get(item.bodegaId) || 0) + item.stock);
  }
  const warehouseRows = bodegas.map(b => {
    const stock = balances.get(b.id) || 0;
    return `<tr><td>${escapeHtml(b.nombre)}</td><td>${stock}</td><td>${b.capacidad}
      <progress class="capacity-meter" aria-label="Ocupación" value="${stock}" max="${Math.max(1,b.capacidad)}"></progress></td>
      <td>${Math.max(0, b.capacidad - stock)}</td></tr>`;
  });

  const stockTotal = (inventarios || []).reduce(
    (sum, item) => sum + Number(item.stock || 0),
    0
  );

  const cards = [
    ["Bodegas registradas", bodegas.length, "bi-buildings", "blue"],
    ["Productos registrados", productos.length, "bi-box2", "green"],
    ["Unidades en inventario", stockTotal.toLocaleString("es-CO"), "bi-boxes", "gold"],
    ["Registros con stock bajo", lowStock.length, "bi-exclamation-circle", "purple"]
  ];

  const lowRows = (lowStock || []).slice(0, 6).map(x => `
    <tr>
      <td>
        <strong>${escapeHtml(x.productoNombre || "Producto")}</strong>
        <small class="d-block text-muted">ID ${escapeHtml(x.productoId)}</small>
      </td>
      <td>${escapeHtml(x.bodegaNombre || "—")}</td>
      <td>${pill(x.estado || "—")}</td>
      <td><strong>${Number(x.stock || 0)}</strong></td>
    </tr>
  `);

  const recent = [...(movimientos || [])]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, 5)
    .map(x => `
      <tr>
        <td><span class="table-id">#${escapeHtml(x.id)}</span></td>
        <td>${pill(x.tipoMovimiento)}</td>
        <td>${formatDate(x.fecha)}</td>
        <td>${(x.detalles || []).length} producto(s)</td>
      </tr>
    `);

  root.innerHTML = `
    ${pageHeading(
      "VISTA GENERAL",
      "Resumen operativo",
      "Consulta qué productos reponer y dónde hay espacio para recibir mercancía.",
      '<button class="btn btn-primary" onclick="openMovementModal()"><i class="bi bi-plus-lg me-2"></i>Registrar movimiento</button>'
    )}

    <div class="stats-grid">
      ${cards.map(c => `
        <div class="stat-card">
          <div class="stat-icon ${c[3]}"><i class="bi ${c[2]}"></i></div>
          <div class="stat-label">${c[0]}</div>
          <div class="stat-value">${c[1]}</div>

        </div>
      `).join("")}
    </div>

    <div class="dashboard-grid">
      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <h3>Stock bajo</h3>
            <p>Hasta seis registros con menos de 10 unidades, empezando por los más urgentes</p>
          </div>
          <button class="btn btn-sm btn-outline-primary" onclick="navigate('inventarios')">Ver inventario</button>
        </div>
        ${table(["Producto", "Bodega", "Estado", "Stock"], lowRows, "No se encontraron productos con stock bajo.")}
      </section>

      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <h3>Actividad reciente</h3>
            <p>Últimos movimientos registrados</p>
          </div>
          <button class="btn btn-sm btn-outline-primary" onclick="navigate('movimientos')">Ver todos</button>
        </div>
        ${table(["ID", "Tipo", "Fecha", "Detalles"], recent, "Aún no hay movimientos registrados.")}
      </section>
    </div>

    <section class="panel-card my-3">
      <div class="panel-heading"><h3>Capacidad por bodega</h3></div>
      ${table(["Bodega", "Unidades almacenadas", "Capacidad", "Espacio libre"], warehouseRows, "Aún no hay bodegas registradas.")}
    </section>
    <div class="info-strip">
      <i class="bi bi-info-circle"></i>
      <div>
        <strong>Última consulta</strong>
        <span>${formatDate(new Date())}</span>
      </div>
      <button class="btn btn-sm btn-light" onclick="navigate('dashboard')">
        <i class="bi bi-arrow-clockwise me-1"></i>Actualizar
      </button>
    </div>
  `;
}

export { renderDashboard };
