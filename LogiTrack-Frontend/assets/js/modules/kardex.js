import { modal, table, formatDate, pill } from "../shared.js";

export async function abrirKardex(registro) {
  document.getElementById("modalTitle").textContent =
    `Kárdex · ${registro.productoNombre} · ${registro.bodegaNombre}`;
  document.getElementById("modalSaveBtn").style.display = "none";
  const body = document.getElementById("modalBody");
  body.innerHTML = `
    <form class="d-flex gap-2 flex-wrap align-items-end mb-3">
      <label>Desde<input class="form-control" type="date" name="desde"></label>
      <label>Hasta<input class="form-control" type="date" name="hasta"></label>
      <button class="btn btn-outline-primary">Filtrar</button>
    </form>
    <div aria-live="polite">Cargando movimientos…</div>`;
  const form = body.querySelector("form");
  const result = body.querySelector("[aria-live]");
  form.onsubmit = event => event.preventDefault();
  modal.show();

  try {
    const movimientos = await API.kardex(registro.bodegaId, registro.productoId);
    function render() {
      const { desde, hasta } = form.elements;
      const rows = movimientos.filter(item => {
        const dia = item.fecha.slice(0, 10);
        return (!desde.value || dia >= desde.value) && (!hasta.value || dia <= hasta.value);
      }).map(item => `<tr>
        <td>#${item.movimientoId}</td><td>${formatDate(item.fecha)}</td>
        <td>${pill(item.tipo)}</td><td>${item.entrada || "—"}</td><td>${item.salida || "—"}</td>
        <td>${escapeHtml(item.registradoPor)}</td></tr>`);
      result.innerHTML = table(["Movimiento", "Fecha", "Tipo", "Entrada", "Salida", "Registrado por"],
        rows, "Sin movimientos en el período seleccionado.");
    }
    form.oninput = () => {
      form.elements.hasta.min = form.elements.desde.value;
      form.elements.desde.max = form.elements.hasta.value;
    };
    form.onsubmit = event => {
      event.preventDefault();
      render();
    };
    render();
  } catch (error) {
    result.textContent = error.message;
  }
}
