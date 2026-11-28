import { abrirKardex } from "./kardex.js";
import { state, root, modal, pageHeading, table, pill } from "../shared.js";
import { catalogs, options } from "../choices.js";

// INVENTARIOS

async function renderInventories() {
  const [data, low] = await Promise.all([
    API.list("inventarios"),
    API.lowStock().catch(() => [])
  ]);

  state.cache.inventarios = data;

  const rows = data.map(x => `
    <tr>
      <td class="table-id">${x.id}</td>
      <td>${escapeHtml(x.productoNombre)} <small class="d-block text-muted">#${x.productoId}</small></td>
      <td>${escapeHtml(x.bodegaNombre)} <small class="d-block text-muted">#${x.bodegaId}</small></td>
      <td><strong>${x.stock}</strong></td>
      <td>${pill(x.estado)}</td>
      <td><button class="btn btn-sm btn-outline-primary" data-kardex="${x.id}">Ver historial</button></td>
    </tr>
  `);

  const lowRows = low.map(x => `
    <tr>
      <td>${escapeHtml(x.productoNombre)}</td>
      <td>${escapeHtml(x.bodegaNombre)}</td>
      <td>${x.stock}</td>
      <td>${pill(x.estado)}</td>
    </tr>
  `);

  root.innerHTML = `
    ${pageHeading(
      "CONTROL DE EXISTENCIAS",
      "Inventario por bodega",
      "Consulta las existencias registradas y detecta niveles bajos.",
      '<button class="btn btn-primary" onclick="openInventoryModal()"><i class="bi bi-plus-lg me-2"></i>Crear registro</button>'
    )}

    <div class="mini-stats">
      <div><span>Registros</span><strong>${data.length}</strong></div>
      <div><span>Stock total</span><strong>${data.reduce((s, x) => s + Number(x.stock || 0), 0).toLocaleString("es-CO")}</strong></div>
      <div><span>Stock bajo</span><strong>${low.length}</strong></div>
    </div>

    <section class="panel-card">
      <div class="panel-heading">
        <div>
          <h3>Existencias</h3>
          <p>Stock por producto y bodega</p>
        </div>
        <button class="btn btn-sm btn-outline-primary" onclick="navigate('inventarios')">Actualizar</button>
      </div>
      ${table(["ID", "Producto", "Bodega", "Stock", "Estado", "Historial"], rows)}
    </section>

    <section class="panel-card mt-4">
      <div class="panel-heading">
        <div>
          <h3>Alertas de stock bajo</h3>
          <p>El backend identifica registros con menos de 10 unidades</p>
        </div>
      </div>
      ${table(["Producto", "Bodega", "Stock", "Estado"], lowRows, "No hay alertas de stock bajo.")}
    </section>
  `;
  root.querySelectorAll("[data-kardex]").forEach(button => {
    button.addEventListener("click", () => {
      const registro = data.find(item => item.id === Number(button.dataset.kardex));
      abrirKardex(registro);
    });
  });
}

async function openInventoryModal() {
  const [warehouses, products] = await catalogs("bodegas", "productos");
  state.modal = { type: "inventory" };

  document.getElementById("modalTitle").textContent =
    "Crear registro de inventario";

  document.getElementById("modalBody").innerHTML = `
    <form id="entityForm" class="row g-3">
      <div class="col-md-6">
        <label class="form-label">Bodega</label>
        <select aria-label="bodega" class="form-select" name="bodegaId" required>${options(warehouses)}</select>
      </div>

      <div class="col-md-6">
        <label class="form-label">Producto</label>
        <select aria-label="producto" class="form-select" name="productoId" required>${options(products)}</select>
      </div>

      <div class="col-md-6">
        <label class="form-label">Stock inicial</label>
        <input class="form-control" name="stock" type="number" min="1" required>
      </div>

      <div class="col-12 form-hint">
        El stock inicial debe ser mayor que cero. Los cambios posteriores se realizan mediante movimientos.
      </div>
    </form>
  `;

  modal.show();
}

export { renderInventories, openInventoryModal };
