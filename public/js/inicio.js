const API_DETALLE = "/api/procesos/detalle";

const cuerpoTabla = document.getElementById("cuerpoTabla");
const btnVerResultados = document.getElementById("btnVerResultados");

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[caracter]);
}

function dibujarResultados(procesos) {
  if (!Array.isArray(procesos) || procesos.length === 0) {
    cuerpoTabla.innerHTML = `<tr><td colspan="8" class="text-center">No hay resultados para mostrar</td></tr>`;
    return;
  }

  const filas = [];

  for (const p of procesos) {
    const badgeEstado =
      p.estado === "Habilitado"
        ? `<span class="badge bg-success">${escaparHTML(p.estado)}</span>`
        : `<span class="badge bg-secondary">${escaparHTML(p.estado)}</span>`;

    const totalVotos = Number(p.totalVotos || 0);
    const candidatos = Array.isArray(p.candidatos) ? p.candidatos : [];

    if (candidatos.length === 0) {
      filas.push(`
        <tr>
          <td>${escaparHTML(p.idProcesos)}</td>
          <td>${escaparHTML(p.nombreProceso)}</td>
          <td>${escaparHTML(p.anio)}-${escaparHTML(p.periodo)}</td>
          <td>${badgeEstado}</td>
          <td colspan="4" class="text-muted">Sin candidatos registrados</td>
        </tr>
      `);
      continue;
    }

    for (const c of candidatos) {
      const votos = Number(c.votos || 0);
      const porcentaje = totalVotos > 0 ? ((votos / totalVotos) * 100).toFixed(1) : "0.0";

      filas.push(`
        <tr>
          <td>${escaparHTML(p.idProcesos)}</td>
          <td>${escaparHTML(p.nombreProceso)}</td>
          <td>${escaparHTML(p.anio)}-${escaparHTML(p.periodo)}</td>
          <td>${badgeEstado}</td>
          <td>${escaparHTML(c.nombreCompleto)}</td>
          <td>${escaparHTML(c.slogan)}</td>
          <td class="fw-bold">${votos}</td>
          <td>${porcentaje}%</td>
        </tr>
      `);
    }
  }

  cuerpoTabla.innerHTML = filas.join("");
}

async function cargarResultados() {
  try {
    cuerpoTabla.innerHTML = `<tr><td colspan="8" class="text-center">Cargando resultados...</td></tr>`;

    const respuesta = await fetch(API_DETALLE);
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(resultado.message || `Error HTTP: ${respuesta.status}`);
    }

    const lista = Array.isArray(resultado) ? resultado : resultado.data;
    dibujarResultados(lista);
  } catch (e) {
    console.error("Error al consultar resultados:", e);
    cuerpoTabla.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Error: ${escaparHTML(e.message)}</td></tr>`;
  }
}

btnVerResultados?.addEventListener("click", cargarResultados);
cargarResultados();