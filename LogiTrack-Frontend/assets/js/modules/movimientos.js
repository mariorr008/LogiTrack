import { state, root, modal, pageHeading, formatDate, table, pill } from "../shared.js";
import { catalogs, options } from "../choices.js";

// MOVIMIENTOS

async function renderMovements() {
  const data = await API.list("movimientos");
  state.cache.movimientos = data;

  const rows = data.map(x => `
    <tr>
      <td class="table-id">#${x.id}</td>
      <td>${pill(x.tipoMovimiento)}</td>
      <td>${formatDate(x.fecha)}</td>
      <td>${x.bodegaOrigenId ?? "—"}</td>
      <td>${x.bodegaDestinoId ?? "—"}</td>
      <td>${(x.detalles || []).length} producto(s)</td>
      <td>
        <button class="icon-btn" title="Ver detalles" onclick="showMovement(${x.id})">
          <i class="bi bi-eye"></i>
        </button>
      </td>
    </tr>
  `);

  root.innerHTML = `
    ${pageHeading(
      "TRAZABILIDAD",
      "Movimientos",
      "Registra entradas, salidas y transferencias de inventario.",
      '<button class="btn btn-primary" onclick="openMovementModal()"><i class="bi bi-plus-lg me-2"></i>Registrar movimiento</button>'
    )}

    <section class="panel-card">
      <div class="panel-heading">
        <div>
          <h3>Historial de movimientos</h3>
          <p>${data.length} movimiento(s) registrados</p>
        </div>

        <div class="d-flex gap-2">
          <select class="form-select form-select-sm" id="movementFilter" style="width:170px">
            <option value="">Todos los tipos</option>
            <option>ENTRADA</option>
            <option>SALIDA</option>
            <option>TRANSFERENCIA</option>
          </select>

          <button class="btn btn-sm btn-outline-primary" onclick="filterMovements()">Filtrar</button>
        </div>
      </div>

      ${table(["ID", "Tipo", "Fecha", "Bodega origen", "Bodega destino", "Detalles", ""], rows)}
    </section>
  `;
}

async function filterMovements() {
  const type = document.getElementById("movementFilter").value;

  try {
    const data = type
      ? await API.movementsByType(type)
      : await API.list("movimientos");

    const rows = data.map(x => `
      <tr>
        <td class="table-id">#${x.id}</td>
        <td>${pill(x.tipoMovimiento)}</td>
        <td>${formatDate(x.fecha)}</td>
        <td>${x.bodegaOrigenId ?? "—"}</td>
        <td>${x.bodegaDestinoId ?? "—"}</td>
        <td>${(x.detalles || []).length} producto(s)</td>
        <td>
          <button class="icon-btn" onclick="showMovement(${x.id})">
            <i class="bi bi-eye"></i>
          </button>
        </td>
      </tr>
    `);

    document.querySelector("#viewRoot .app-table tbody").innerHTML =
      rows.length
        ? rows.join("")
        : '<tr><td colspan="7" class="table-empty">Sin resultados.</td></tr>';

  } catch (e) {
    showAlert(e.message);
  }
}

async function openMovementModal() {
  const [warehouses, products, inventory, people] = await catalogs("bodegas", "productos", "inventarios", "auth/responsables");
  state.modal = { type: "movement" };

  document.getElementById("modalTitle").textContent =
    "Registrar movimiento";

  document.getElementById("modalBody").innerHTML = `
    <form id="entityForm" class="row g-3">

      <div class="col-md-6">
        <label class="form-label">Tipo de movimiento</label>
        <select class="form-select" name="tipoMovimiento" id="movementType" required>
          <option value="ENTRADA">Entrada</option>
          <option value="SALIDA">Salida</option>
          <option value="TRANSFERENCIA">Transferencia</option>
        </select>
      </div>

      <div class="col-md-6">
        <label class="form-label">Usuario responsable</label>
        <select aria-label="usuarioResponsable" class="form-select" name="usuarioResponsableId" required>${options(people)}</select>

      </div>

      <div class="col-md-6">
        <label class="form-label">Bodega origen</label>
        <select aria-label="bodegaOrigen" class="form-select" name="bodegaOrigenId" required>${options(warehouses)}</select>
      </div>

      <div class="col-md-6">
        <label class="form-label">Bodega destino</label>
        <select aria-label="bodegaDestino" class="form-select" name="bodegaDestinoId" required>${options(warehouses)}</select>
      </div>

      <div class="col-12">
        <div class="d-flex align-items-center justify-content-between">
          <label class="form-label mb-0">Detalle de productos</label>
          <button type="button" class="btn btn-sm btn-outline-primary" id="addDetail">
            <i class="bi bi-plus"></i> Agregar producto
          </button>
        </div>

        <div id="movementDetails" class="movement-details mt-2">
          ${detailRow()}
        </div>
      </div>

      <div class="col-12 form-hint">
        Entrada: bodega destino. Salida: bodega origen. Transferencia: ambas bodegas.
      </div>
    </form>
  `;

  const form = document.getElementById("entityForm");
  const { tipoMovimiento, bodegaOrigenId: origin, bodegaDestinoId: destination } = form.elements;
  function refresh() {
    const entry = tipoMovimiento.value === "ENTRADA";
    origin.disabled = entry;
    if (entry) origin.value = "";
    destination.disabled = tipoMovimiento.value === "SALIDA";
    destination.innerHTML = options(warehouses.filter(b => String(b.id) !== origin.value), destination.value);
    if (destination.disabled) destination.value = "";
    const stocks = inventory.filter(x => String(x.bodegaId) === origin.value && x.stock > 0 && x.estado !== "INACTIVO");
    const inactive = new Set(inventory.filter(x => String(x.bodegaId) === destination.value && x.estado === "INACTIVO").map(x => x.productoId));
    const available = (entry ? products : stocks.map(x => ({
      id: x.productoId, nombre: `${x.productoNombre} · ${x.stock} disponibles`
    }))).filter(x => !inactive.has(x.id));
    const selected = [...form.querySelectorAll('[name="productoId"]')].map(el => el.value);
    for (const row of form.querySelectorAll(".detail-row")) {
      const product = row.querySelector("select");
      const quantity = row.querySelector('[name="cantidad"]');
      const query = row.querySelector('[type="search"]').value.trim().toLocaleLowerCase("es");
      const choices = available.filter(x => String(x.id) === product.value || (!selected.includes(String(x.id)) && x.nombre.toLocaleLowerCase("es").includes(query)));
      product.innerHTML = options(choices, product.value, choices.length ? "Selecciona un producto" : "Sin productos disponibles");
      const stock = stocks.find(x => String(x.productoId) === product.value);
      if (stock && !entry) quantity.max = stock.stock;
      else quantity.removeAttribute("max");
      row.querySelector("button").disabled = selected.length === 1;
    }
  }
  form.addEventListener("change", refresh);
  form.addEventListener("input", event => {
    if (event.target.type === "search") refresh();
  });
  form.addEventListener("click", event => {
    const remove = event.target.closest(".detail-row button");
    if (remove) remove.closest(".detail-row").remove();
    else if (event.target.closest("#addDetail")) {
      document.getElementById("movementDetails").insertAdjacentHTML("beforeend", detailRow());
    } else return;
    refresh();
  });
  refresh();

  modal.show();
}

function detailRow() {
  return `
    <div class="detail-row">
      <div><input type="search" class="form-control mb-1" placeholder="Buscar producto" aria-label="Buscar producto">
      <select aria-label="Producto" class="form-select" name="productoId" required></select></div>
      <input class="form-control" aria-label="Cantidad" name="cantidad" type="number" min="1" placeholder="Cantidad" required>
      <button type="button" class="icon-btn danger" aria-label="Quitar producto">
        <i class="bi bi-x-lg"></i>
      </button>
    </div>
  `;
}

async function showMovement(id) {
  try {
    const x = await API.get("movimientos", id);

    document.getElementById("modalTitle").textContent =
      `Movimiento #${id}`;

    document.getElementById("modalBody").innerHTML = `
      <div class="detail-summary">
        <div><span>Tipo</span>${pill(x.tipoMovimiento)}</div>
        <div><span>Fecha</span><strong>${formatDate(x.fecha)}</strong></div>
        <div><span>Bodega origen</span><strong>${x.bodegaOrigenId ?? "—"}</strong></div>
        <div><span>Bodega destino</span><strong>${x.bodegaDestinoId ?? "—"}</strong></div>
      </div>

      ${table(
        ["Producto", "ID", "Cantidad"],
        (x.detalles || []).map(d => `
          <tr>
            <td>${escapeHtml(d.productoNombre)}</td>
            <td>${d.productoId}</td>
            <td>${d.cantidad}</td>
          </tr>
        `)
      )}
    `;

    document.getElementById("modalSaveBtn").style.display = "none";
    modal.show();

  } catch (e) {
    showAlert(e.message);
  }
}

export { renderMovements, filterMovements, openMovementModal, showMovement };
