
export const state = { view: "dashboard", modal: null, cache: {} };
export const root = document.getElementById("viewRoot");
export const modalElement = document.getElementById("appModal");
export const modal = new bootstrap.Modal(modalElement);

export function pageHeading(kicker, title, description, action = "") {
  return `
    <div class="page-heading">
      <div>
        <div class="eyebrow">${kicker}</div>
        <h1>${title}</h1>
        <p>${description}</p>
      </div>
      ${action}
    </div>
  `;
}

export function errorPanel(error) {
  const forbidden = error.status === 403;

  return `
    <div class="empty-panel">
      <div class="empty-icon">
        <i class="bi bi-${forbidden ? "lock" : "exclamation-triangle"}"></i>
      </div>
      <h3>${forbidden ? "Acceso restringido" : "No se pudo cargar la información"}</h3>
      <p>${escapeHtml(error.message)}</p>
      ${
        forbidden
          ? '<small>Tu usuario no tiene permisos para consultar este módulo. Los permisos se validan en el backend.</small>'
          : '<button class="btn btn-outline-primary mt-3" onclick="navigate(state.view)">Reintentar</button>'
      }
    </div>
  `;
}

export function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? escapeHtml(value)
    : date.toLocaleString("es-CO");
}

export function money(value) {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 2
  }).format(Number(value || 0));
}

export function table(headers, rows, empty = "No hay registros para mostrar.") {
  return `
    <div class="table-wrap">
      <table class="table app-table">
        <thead>
          <tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr>
        </thead>
        <tbody>
          ${
            rows.length
              ? rows.join("")
              : `<tr><td colspan="${headers.length}" class="table-empty">${empty}</td></tr>`
          }
        </tbody>
      </table>
    </div>
  `;
}

export function pill(text) {
  const value = String(text || "—");

  const cls =
    value === "ACTIVO" || value === "ENTRADA" ? "success" :
    value === "AGOTADO" || value === "SALIDA" ? "warning" :
    value === "INACTIVO" ? "secondary" : "neutral";

  return `<span class="status-pill ${cls}">${escapeHtml(value)}</span>`;
}

export function actions(id, canEdit = true) {
  return `
    <div class="row-actions">
      ${
        canEdit
          ? `<button class="icon-btn" title="Editar" data-action="edit" data-id="${id}">
               <i class="bi bi-pencil"></i>
             </button>`
          : ""
      }
      <button class="icon-btn danger" title="Eliminar" data-action="delete" data-id="${id}">
        <i class="bi bi-trash3"></i>
      </button>
    </div>
  `;
}

