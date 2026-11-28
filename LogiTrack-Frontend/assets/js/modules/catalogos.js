import { state, root, modal, pageHeading, money, table, actions } from "../shared.js";
import { catalogs, options } from "../choices.js";

// CONFIGURACIÓN CRUD

const crudConfig = {
  bodegas: {
    title: "Bodegas",
    desc: "Administra los espacios de almacenamiento y su capacidad.",
    resource: "bodegas",
    headers: ["ID", "Nombre", "Ciudad ID", "Dirección", "Capacidad", "Encargado ID", "Acciones"],

    map: x => `
      <tr>
        <td class="table-id">${x.id}</td>
        <td><strong>${escapeHtml(x.nombre)}</strong></td>
        <td>${x.ciudadId ?? "—"}</td>
        <td>${escapeHtml(x.direccion)}</td>
        <td>${x.capacidad ?? "—"}</td>
        <td>${x.encargadoId ?? "—"}</td>
        <td>${actions(x.id)}</td>
      </tr>
    `,

    fields: [
      { name: "nombre", label: "Nombre de la bodega", required: true },
      { name: "ciudadId", label: "ID de ciudad", type: "number", required: true },
      { name: "direccion", label: "Dirección", required: true },
      { name: "capacidad", label: "Capacidad (unidades)", type: "number", required: true },
      { name: "encargadoId", label: "ID del encargado (opcional)", type: "number" }
    ],

    body: f => ({
      nombre: f.nombre,
      ciudadId: Number(f.ciudadId),
      direccion: f.direccion,
      capacidad: Number(f.capacidad),
      encargadoId: f.encargadoId ? Number(f.encargadoId) : null
    })
  },

  productos: {
    title: "Productos",
    desc: "Gestiona el catálogo de productos de la organización.",
    resource: "productos",
    headers: ["ID", "Producto", "Marca", "Categoría", "Precio", "Acciones"],

    map: x => `
      <tr>
        <td class="table-id">${x.id}</td>
        <td><strong>${escapeHtml(x.nombre)}</strong></td>
        <td>${escapeHtml(x.marcaNombre || x.marcaId)}</td>
        <td>${escapeHtml(x.categoriaNombre || x.categoriaId)}</td>
        <td>${money(x.precio)}</td>
        <td>${actions(x.id)}</td>
      </tr>
    `,

    fields: [
      { name: "nombre", label: "Nombre del producto", required: true },
      { name: "marcaId", label: "ID de marca", type: "number", required: true },
      { name: "categoriaId", label: "ID de categoría", type: "number", required: true },
      { name: "precio", label: "Precio", type: "number", step: "0.01", required: true }
    ],

    body: f => ({
      nombre: f.nombre,
      marcaId: Number(f.marcaId),
      categoriaId: Number(f.categoriaId),
      precio: Number(f.precio)
    })
  },

  ciudades: {
    title: "Ciudades",
    desc: "Catálogo de ciudades asociadas a las bodegas.",
    resource: "ciudades",
    headers: ["ID", "Nombre", "Acciones"],
    map: x => `
      <tr>
        <td class="table-id">${x.id}</td>
        <td><strong>${escapeHtml(x.nombre)}</strong></td>
        <td>${actions(x.id)}</td>
      </tr>
    `,
    fields: [{ name: "nombre", label: "Nombre de la ciudad", required: true }],
    body: f => ({ nombre: f.nombre })
  },

  marcas: {
    title: "Marcas",
    desc: "Administra las marcas de los productos.",
    resource: "marcas",
    headers: ["ID", "Nombre", "Acciones"],
    map: x => `
      <tr>
        <td class="table-id">${x.id}</td>
        <td><strong>${escapeHtml(x.nombre)}</strong></td>
        <td>${actions(x.id)}</td>
      </tr>
    `,
    fields: [{ name: "nombre", label: "Nombre de la marca", required: true }],
    body: f => ({ nombre: f.nombre })
  },

  categorias: {
    title: "Categorías",
    desc: "Organiza los productos por categoría.",
    resource: "categorias",
    headers: ["ID", "Nombre", "Acciones"],
    map: x => `
      <tr>
        <td class="table-id">${x.id}</td>
        <td><strong>${escapeHtml(x.nombre)}</strong></td>
        <td>${actions(x.id)}</td>
      </tr>
    `,
    fields: [{ name: "nombre", label: "Nombre de la categoría", required: true }],
    body: f => ({ nombre: f.nombre })
  }
};

// CRUD

async function renderCrud(view) {
  const cfg = crudConfig[view];
  const data = await API.list(cfg.resource);

  state.cache[view] = data;

  const canCreate = view !== "ciudades" || true;

  root.innerHTML = `
    ${pageHeading(
      "GESTIÓN DE DATOS",
      cfg.title,
      cfg.desc,
      `<button class="btn btn-primary" onclick="openCrudModal('${view}')"><i class="bi bi-plus-lg me-2"></i>Nuevo registro</button>`
    )}

    <section class="panel-card">
      <div class="panel-heading">
        <div>
          <h3>Listado de ${cfg.title.toLowerCase()}</h3>
          <p>${data.length} registro(s) encontrados</p>
        </div>
        <button class="btn btn-sm btn-outline-primary" onclick="navigate('${view}')">
          <i class="bi bi-arrow-clockwise me-1"></i>Actualizar
        </button>
      </div>

      ${table(cfg.headers, data.map(cfg.map))}
    </section>
  `;

  root.querySelectorAll("[data-action]").forEach(btn => {
    btn.addEventListener("click", () => {
      handleCrudAction(view, Number(btn.dataset.id), btn.dataset.action);
    });
  });
}

async function handleCrudAction(view, id, action) {
  const cfg = crudConfig[view];

  if (action === "edit") {
    const item = (state.cache[view] || []).find(x => x.id === id);
    if (item) window.openCrudModal(view, item);

  } else if (action === "delete") {
    if (!confirm(`¿Seguro que deseas eliminar el registro #${id}?`)) return;

    try {
      await API.remove(cfg.resource, id);
      showAlert("Registro eliminado correctamente.", "success");
      await navigate(view);
    } catch (e) {
      showAlert(e.message);
    }
  }
}

async function openCrudModal(view, item = null) {
  const cfg = crudConfig[view];

  const sources = { ciudadId: "ciudades", encargadoId: "auth/encargados", marcaId: "marcas", categoriaId: "categorias" };
  const fields = cfg.fields.filter(field => sources[field.name]);
  const lists = await catalogs(...fields.map(field => sources[field.name]));
  const choices = Object.fromEntries(fields.map((field, i) => [field.name, lists[i]]));
  if (choices.encargadoId) {
    const assigned = new Set(state.cache.bodegas.filter(b => b.id !== item?.id).map(b => b.encargadoId));
    choices.encargadoId = choices.encargadoId.filter(e => !assigned.has(e.id));
    if (item?.encargadoId && !choices.encargadoId.some(e => e.id === item.encargadoId)) {
      choices.encargadoId.push({ id: item.encargadoId, nombre: "Conservar encargado actual" });
    }
  }
  state.modal = {
    type: "crud",
    view,
    id: item?.id
  };

  document.getElementById("modalTitle").textContent =
    item ? `Editar ${cfg.title.slice(0, -1).toLowerCase()}` : "Nuevo registro";

  document.getElementById("modalBody").innerHTML = `
    <form id="entityForm" class="row g-3">
      ${cfg.fields.map(field => {
        const val = item?.[field.name] ?? "";

        if (choices[field.name]) {
          const title = { ciudadId: "Ciudad", encargadoId: "Encargado (opcional)", marcaId: "Marca", categoriaId: "Categoría" }[field.name];
          return `<label class="col-md-6">${title}<select class="form-select" name="${field.name}" ${field.required ? "required" : ""}>${options(choices[field.name], val)}</select></label>`;
        }
        return `
          <div class="col-md-6">
            <label class="form-label">${field.label}</label>
            <input
              class="form-control"
              name="${field.name}"
              type="${field.type || "text"}"
              ${field.step ? `step="${field.step}"` : ""}
              ${field.required ? "required" : ""}
              value="${escapeHtml(val)}"
            >
          </div>
        `;
      }).join("")}
    </form>
  `;

  modal.show();
}

export { renderCrud, openCrudModal, crudConfig };
