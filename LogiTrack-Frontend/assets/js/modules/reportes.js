import { root, pageHeading, table } from "../shared.js";

// REPORTES

async function renderReports() {
  const report = await API.report();

  const stocks = report.stockPorBodega || [];
  const top = report.productosMasMovidos || [];

  const max = Math.max(
    1,
    ...stocks.map(x => Number(x.stockTotal || 0))
  );

  const stockBars = stocks.map(x => `
    <div class="bar-row">
      <div class="bar-label">
        <span>${escapeHtml(x.bodegaNombre)}</span>
        <strong>${x.stockTotal}</strong>
      </div>
      <div class="bar-track">
        <div class="bar-fill" style="width:${Math.max(2, Number(x.stockTotal || 0) / max * 100)}%"></div>
      </div>
    </div>
  `).join("");

  const rows = top.map((x, i) => `
    <tr>
      <td><span class="rank-number">${i + 1}</span></td>
      <td><strong>${escapeHtml(x.productoNombre)}</strong></td>
      <td>${x.productoId}</td>
      <td><strong>${x.cantidadMovida}</strong></td>
    </tr>
  `);

  root.innerHTML = `
    ${pageHeading(
      "ANÁLISIS",
      "Reportes generales",
      "Indicadores consolidados de existencias y rotación de productos.",
      '<button class="btn btn-outline-primary" onclick="navigate(\'reportes\')"><i class="bi bi-arrow-clockwise me-1"></i>Actualizar</button>'
    )}

    <div class="report-grid">
      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <h3>Stock por bodega</h3>
            <p>Unidades registradas en cada bodega</p>
          </div>
        </div>
        <div class="bars-container">
          ${stockBars || '<div class="table-empty">No hay información disponible.</div>'}
        </div>
      </section>

      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <h3>Productos más movidos</h3>
            <p>Ordenados por cantidad acumulada</p>
          </div>
        </div>
        ${table(["Posición", "Producto", "ID", "Cantidad"], rows, "No hay movimientos para calcular el ranking.")}
      </section>
    </div>
  `;
}

export { renderReports };
