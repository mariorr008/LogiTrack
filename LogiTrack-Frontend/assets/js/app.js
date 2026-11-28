import { state, root, modalElement, modal, errorPanel } from "./shared.js";
import { renderUsers } from "./modules/usuarios.js";
import { renderReports } from "./modules/reportes.js";
import { renderAudits, showAudit } from "./modules/auditorias.js";
import { renderMovements, filterMovements, openMovementModal, showMovement } from "./modules/movimientos.js";
import { renderInventories, openInventoryModal } from "./modules/inventario.js";
import { renderCrud, openCrudModal, crudConfig } from "./modules/catalogos.js";
import { renderDashboard } from "./modules/dashboard.js";
const labels = {
  dashboard: "Dashboard",
  bodegas: "Bodegas",
  productos: "Productos",
  inventarios: "Inventario",
  movimientos: "Movimientos",
  auditorias: "Auditorías",
  reportes: "Reportes",
  usuarios: "Usuarios",
  ciudades: "Ciudades",
  marcas: "Marcas",
  categorias: "Categorías"
};

document.addEventListener("DOMContentLoaded", async () => {
  if (!getToken()) {
    location.href = "login.html";
    return;
  }

  document.getElementById("userEmail").textContent =
    localStorage.getItem("logitrack_email") || "Sesión activa";

  document.getElementById("logoutBtn").addEventListener("click", () => {
    clearSession();
    location.href = "login.html";
  });

  document.getElementById("mobileMenu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("sidebar-open");
  });

  document.getElementById("sideNav").addEventListener("click", event => {
    const button = event.target.closest("[data-view]");
    if (!button) return;

    navigate(button.dataset.view);
    document.getElementById("sidebar").classList.remove("sidebar-open");
  });

  document.getElementById("modalSaveBtn").addEventListener("click", saveModal);

  await navigate("dashboard");
});

async function navigate(view) {
  state.view = view;

  document.querySelectorAll(".side-nav [data-view]").forEach(el => {
    el.classList.toggle("active", el.dataset.view === view);
  });

  document.getElementById("topbarTitle").textContent =
    labels[view] || "LogiTrack";

  root.innerHTML = `
    <div class="loading-state">
      <span class="spinner-border"></span>
      <span>Cargando información...</span>
    </div>
  `;

  try {
    if (view === "dashboard") return await renderDashboard();
    if (view === "bodegas") return await renderCrud("bodegas");
    if (view === "productos") return await renderCrud("productos");
    if (view === "inventarios") return await renderInventories();
    if (view === "movimientos") return await renderMovements();
    if (view === "auditorias") return await renderAudits();
    if (view === "reportes") return await renderReports();
    if (view === "usuarios") return await renderUsers();

    if (["ciudades", "marcas", "categorias"].includes(view)) {
      return await renderCrud(view);
    }
  } catch (error) {
    root.innerHTML = errorPanel(error);
  }
}

// GUARDAR FORMULARIOS

async function saveModal() {
  const form = document.getElementById("entityForm");

  if (!form) {
    modal.hide();
    return;
  }

  if (!form.reportValidity()) return;

  const values = Object.fromEntries(new FormData(form).entries());

  const button = document.getElementById("modalSaveBtn");

  button.disabled = true;
  button.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Guardando...';

  try {
    const cfg = state.modal;

    if (cfg.type === "crud") {
      const config = crudConfig[cfg.view];
      const body = config.body(values);

      if (cfg.id) {
        await API.update(config.resource, cfg.id, body);
      } else {
        await API.create(config.resource, body);
      }

      modal.hide();
      showAlert("Información guardada correctamente.", "success");
      await navigate(cfg.view);

    } else if (cfg.type === "inventory") {
      await API.create("inventarios", {
        bodegaId: Number(values.bodegaId),
        productoId: Number(values.productoId),
        stock: Number(values.stock)
      });

      modal.hide();
      showAlert("Registro de inventario creado.", "success");
      await navigate("inventarios");

    } else if (cfg.type === "movement") {
      const details = [...form.querySelectorAll(".detail-row")].map(row => ({
        productoId: Number(row.querySelector('[name="productoId"]').value),
        cantidad: Number(row.querySelector('[name="cantidad"]').value)
      }));

      const body = {
        tipoMovimiento: values.tipoMovimiento,
        usuarioResponsableId: Number(values.usuarioResponsableId),
        bodegaOrigenId: values.bodegaOrigenId
          ? Number(values.bodegaOrigenId)
          : null,
        bodegaDestinoId: values.bodegaDestinoId
          ? Number(values.bodegaDestinoId)
          : null,
        detalles: details
      };

      await API.create("movimientos", body);

      modal.hide();
      showAlert("Movimiento registrado correctamente.", "success");
      await navigate(state.view);
    }

  } catch (error) {
    showAlert(error.message, "danger");

  } finally {
    button.disabled = false;
    button.textContent = "Guardar";
  }
}

modalElement.addEventListener("hidden.bs.modal", () => {
  document.getElementById("modalSaveBtn").style.display = "";
});

Object.assign(window, { state, navigate, filterMovements, showMovement, showAudit });
for (const handler of [openCrudModal, openInventoryModal, openMovementModal]) {
  window[handler.name] = (...args) => handler(...args).catch(error => showAlert(error.message, "danger"));
}
