const API_DETALLE = "/api/procesos/detalle";
const contenedorProcesos = document.getElementById("contenedorProcesos");
const btnRecargarProcesos = document.getElementById("btnRecargarProcesos");

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[caracter]);
}

function renderProcesos(procesos) {
  if (!Array.isArray(procesos) || procesos.length === 0) {
    contenedorProcesos.innerHTML = `<div class="col-12"><div class="alert alert-info">No hay procesos registrados.</div></div>`;
    return;
  }

  contenedorProcesos.innerHTML = procesos
    .map((proc) => {
      const badge =
        proc.estado === "Habilitado"
          ? `<span class="badge bg-success">${escaparHTML(proc.estado)}</span>`
          : `<span class="badge bg-secondary">${escaparHTML(proc.estado)}</span>`;

      const candidatosHTML = (proc.candidatos || [])
        .map((cand) => {
          const propuestasItems = (cand.propuestas || [])
            .map((pr) => `<li class="list-group-item py-1">${escaparHTML(pr.descripcion)}</li>`)
            .join("");

          return `
            <div class="col-md-4">
              <div class="card h-100 border">
                <div class="card-body">
                  <h6 class="card-title mb-1">${escaparHTML(cand.nombreCompleto)}</h6>
                  <p class="text-primary fst-italic small mb-2">"${escaparHTML(cand.slogan)}"</p>
                  <div class="small fw-semibold mb-1">Propuestas:</div>
                  <ul class="list-group list-group-flush small">
                    ${propuestasItems || '<li class="list-group-item py-1 text-muted">Sin propuestas</li>'}
                  </ul>
                </div>
              </div>
            </div>
          `;
        })
        .join("");

      return `
        <div class="col-12">
          <div class="card shadow-sm">
            <div class="card-header d-flex justify-content-between align-items-center flex-wrap gap-2">
              <div>
                <h5 class="mb-0">${escaparHTML(proc.nombreProceso)} <small class="text-muted">(${escaparHTML(proc.anio)} - Periodo ${escaparHTML(proc.periodo)})</small></h5>
                <small class="text-muted">${escaparHTML(proc.objetivo)}</small>
              </div>
              <div>${badge}</div>
            </div>
            <div class="card-body">
              <div class="row g-3">
                ${candidatosHTML || '<div class="col-12 text-muted">No hay candidatos en este proceso.</div>'}
              </div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");
}

async function cargarDetalleProcesos() {
  contenedorProcesos.innerHTML = `<div class="col-12 text-center py-4">Cargando procesos, candidatos y propuestas...</div>`;
  try {
    const resp = await fetch(API_DETALLE);
    const data = await resp.json();
    if (!resp.ok) throw new Error(data.message || `Error HTTP ${resp.status}`);
    renderProcesos(data.data);
  } catch (err) {
    console.error(err);
    contenedorProcesos.innerHTML = `<div class="col-12"><div class="alert alert-danger">${escaparHTML(err.message)}</div></div>`;
  }
}

btnRecargarProcesos?.addEventListener("click", cargarDetalleProcesos);
cargarDetalleProcesos();