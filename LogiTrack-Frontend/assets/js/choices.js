export function options(items, selected = "", hint = "Selecciona una opción") {
  return `<option value="">${escapeHtml(hint)}</option>` + items.map(item =>
    `<option value="${Number(item.id)}" ${String(item.id) === String(selected) ? "selected" : ""}>${escapeHtml(item.nombre)}</option>`
  ).join("");
}

export async function catalogs(...resources) {
  return Promise.all(resources.map(resource => API.list(resource)));
}
