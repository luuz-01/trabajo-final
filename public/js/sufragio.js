const API_PROCESOS = "/api/procesos";
const API_VALIDAR = "/api/sufragio/validar";
const API_VOTAR = "/api/sufragio/votar";

const selectProceso = document.getElementById("selectProceso");
const formValidarDni = document.getElementById("formValidarDni");
const inputDni = document.getElementById("inputDni");
const btnValidarDni = document.getElementById("btnValidarDni");
const seccionCandidatos = document.getElementById("seccionCandidatos");
const infoVotante = document.getElementById("infoVotante");
const listaCandidatos = document.getElementById("listaCandidatos");
const alertaSufragio = document.getElementById("alertaSufragio");

let estadoValidado = null;

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[caracter]);
}

function mostrarAlerta(tipo, mensaje) {
  alertaSufragio.className = `alert alert-${tipo}`;
  alertaSufragio.textContent = mensaje;
}

function ocultarAlerta() {
  alertaSufragio.className = "d-none";
  alertaSufragio.textContent = "";
}

async function cargarProcesosSelect() {
  try {
    const resp = await fetch(API_PROCESOS);
    const json = await resp.json();
    if (!resp.ok) throw new Error(json.message || "Error al cargar procesos");

    const procesos = Array.isArray(json.data) ? json.data : [];
    if (procesos.length === 0) {
      selectProceso.innerHTML = `<option value="">No hay procesos disponibles</option>`;
      return;
    }

    selectProceso.innerHTML =
      `<option value="">Seleccione un proceso</option>` +
      procesos
        .map(
          (p) =>
            `<option value="${escaparHTML(p.idProcesos)}">${escaparHTML(p.nombreProceso)} (${escaparHTML(p.estado)})</option>`,
        )
        .join("");
  } catch (err) {
    selectProceso.innerHTML = `<option value="">Error cargando procesos</option>`;
    mostrarAlerta("danger", err.message);
  }
}

async function manejarValidacion(e) {
  e.preventDefault();
  ocultarAlerta();
  seccionCandidatos.classList.add("d-none");
  listaCandidatos.innerHTML = "";
  estadoValidado = null;

  const idProcesos = selectProceso.value;
  const dni = inputDni.value.trim();

  if (!idProcesos || !/^\d{8}$/.test(dni)) {
    mostrarAlerta("warning", "Seleccione un proceso e ingrese un DNI válido de 8 dígitos.");
    return;
  }

  btnValidarDni.disabled = true;
  try {
    const url = `${API_VALIDAR}?dni=${encodeURIComponent(dni)}&idProcesos=${encodeURIComponent(idProcesos)}`;
    const resp = await fetch(url);
    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data.message || "No se pudo validar su elegibilidad");
    }

    estadoValidado = {
      dni: data.persona.dni,
      idProcesos: data.proceso.idProcesos,
      nombreProceso: data.proceso.nombreProceso,
    };

    infoVotante.textContent = `Votante: ${data.persona.nombreCompleto} (DNI: ${data.persona.dni}) — Proceso: ${data.proceso.nombreProceso}`;

    listaCandidatos.innerHTML = (data.candidatos || [])
      .map(
        (cand) => `
          <div class="col-md-4">
            <div class="card h-100">
              <div class="card-body d-flex flex-column justify-content-between">
                <div>
                  <h5 class="card-title mb-1">${escaparHTML(cand.nombreCompleto)}</h5>
                  <p class="text-muted fst-italic">"${escaparHTML(cand.slogan)}"</p>
                </div>
                <button
                  type="button"
                  class="btn btn-outline-primary w-100 mt-3 btn-elegir-candidato"
                  data-id-candidato="${escaparHTML(cand.idCandidatos)}"
                  data-nombre-candidato="${escaparHTML(cand.nombreCompleto)}"
                >
                  Votar por este candidato
                </button>
              </div>
            </div>
          </div>
        `,
      )
      .join("");

    seccionCandidatos.classList.remove("d-none");
  } catch (err) {
    mostrarAlerta("danger", err.message);
  } finally {
    btnValidarDni.disabled = false;
  }
}

async function manejarClickCandidato(e) {
  const boton = e.target.closest(".btn-elegir-candidato");
  if (!boton || !estadoValidado) return;

  const idCandidatos = Number(boton.dataset.idCandidato);
  const nombreCandidato = boton.dataset.nombreCandidato;

  const confirmado = window.confirm(
    `¿Está seguro que desea emitir su voto por ${nombreCandidato} en el proceso "${estadoValidado.nombreProceso}"?`,
  );

  if (!confirmado) return;

  const botones = listaCandidatos.querySelectorAll("button");
  botones.forEach((b) => (b.disabled = true));

  try {
    const resp = await fetch(API_VOTAR, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dni: estadoValidado.dni,
        idProcesos: estadoValidado.idProcesos,
        idCandidatos,
      }),
    });
    const data = await resp.json();

    if (!resp.ok) {
      throw new Error(data.message || "No se pudo registrar el voto");
    }

    seccionCandidatos.classList.add("d-none");
    formValidarDni.reset();
    estadoValidado = null;
    mostrarAlerta("success", data.message || "Voto registrado correctamente.");
  } catch (err) {
    mostrarAlerta("danger", err.message);
    botones.forEach((b) => (b.disabled = false));
  }
}

formValidarDni?.addEventListener("submit", manejarValidacion);
listaCandidatos?.addEventListener("click", manejarClickCandidato);
cargarProcesosSelect();