import { state, root, modal, pageHeading, formatDate, table, pill } from "../shared.js";

// AUDITORÍAS

async function renderAudits() {
  const data = await API.list("auditorias");
  state.cache.auditorias = data;

  const rows = data.map(x => `
    <tr>
      <td class="table-id">#${x.id}</td>
      <td>${formatDate(x.fechaHora)}</td>
      <td>${pill(x.tipoOperacion)}</td>
      <td>${escapeHtml(x.usuarioNombre || x.usuario?.nombre || x.usuarioId || "—")}</td>
      <td>${escapeHtml(x.entidadAfectada)}</td>
      <td>${escapeHtml(x.registroAfectadoId)}</td>
      <td>
        <button class="icon-btn" onclick="showAudit(${x.id})">
          <i class="bi bi-eye"></i>
        </button>
      </td>
    </tr>
  `);

  root.innerHTML = `
    ${pageHeading(
      "SEGUIMIENTO Y CONTROL",
      "Auditorías",
      "Consulta el historial de operaciones registradas por el sistema.",
      '<button class="btn btn-sm btn-outline-primary" onclick="navigate(\'auditorias\')"><i class="bi bi-arrow-clockwise me-1"></i>Actualizar</button>'
    )}

    <section class="panel-card">
      <div class="panel-heading">
        <div>
          <h3>Registro de auditoría</h3>
          <p>${data.length} evento(s) encontrados</p>
        </div>
      </div>

      ${table(["ID", "Fecha", "Operación", "Usuario", "Entidad", "Registro", ""], rows)}
    </section>
  `;
}

async function showAudit(id) {
  try {
    const x = await API.get("auditorias", id);

    document.getElementById("modalTitle").textContent =
      `Auditoría #${id}`;

    document.getElementById("modalBody").innerHTML = `
      <div class="detail-summary">
        <div><span>Fecha</span><strong>${formatDate(x.fechaHora)}</strong></div>
        <div><span>Operación</span>${pill(x.tipoOperacion)}</div>
        <div><span>Entidad</span><strong>${escapeHtml(x.entidadAfectada)}</strong></div>
        <div><span>ID afectado</span><strong>${escapeHtml(x.registroAfectadoId)}</strong></div>
      </div>

      <label class="form-label mt-3">Valores anteriores</label>
      <pre class="json-view">${escapeHtml(prettyJson(x.valoresAnteriores))}</pre>

      <label class="form-label">Valores nuevos</label>
      <pre class="json-view">${escapeHtml(prettyJson(x.valoresNuevos))}</pre>
    `;

    document.getElementById("modalSaveBtn").style.display = "none";
    modal.show();

  } catch (e) {
    showAlert(e.message);
  }
}

function prettyJson(value) {
  if (!value) return "Sin información";

  try {
    return JSON.stringify(
      typeof value === "string" ? JSON.parse(value) : value,
      null,
      2
    );
  } catch {
    return String(value);
  }
}

export { renderAudits, showAudit };
