const API = "http://localhost:3000/api/procesos";

const cuerpoTabla = document.getElementById("cuerpoTabla");
const btnVerResultados = document.getElementById("btnVerResultados");

function formatearFecha(fechaISO) {
  if (!fechaISO) return "";
  return String(fechaISO).split("T")[0];
}

function dibujarTabla(procesos) {
  if (!Array.isArray(procesos) || procesos.length === 0) {
    cuerpoTabla.innerHTML = `<tr><td colspan="8" class="text-center">No hay resultados para mostrar</td></tr>`;
    return;
  }

  cuerpoTabla.innerHTML = "";

  procesos.forEach((p) => {
    const badgeEstado =
      p.estado === "Habilitado"
        ? `<span class="badge bg-success">${p.estado}</span>`
        : `<span class="badge bg-secondary">${p.estado}</span>`;

    cuerpoTabla.innerHTML += `
      <tr>
        <td>${p.idProcesos}</td>
        <td>${p.nombreProceso}</td>
        <td>${formatearFecha(p.fechaInicio)}</td>
        <td>${formatearFecha(p.fechaFin)}</td>
        <td>${p.anio}</td>
        <td>${p.periodo}</td>
        <td>${p.objetivo}</td>
        <td>${badgeEstado}</td>
      </tr>
    `;
  });
}

async function cargarProcesos() {
  try {
    cuerpoTabla.innerHTML = `<tr><td colspan="8" class="text-center">Cargando resultados...</td></tr>`;

    const respuesta = await fetch(API);
    if (!respuesta.ok) {
      throw new Error(`Error HTTP: ${respuesta.status}`);
    }

    const resultado = await respuesta.json();
    // Soporta tanto { ok: true, data: [...] } como un arreglo directo [...]
    const lista = Array.isArray(resultado) ? resultado : resultado.data;

    dibujarTabla(lista);
  } catch (e) {
    console.error("Error al consultar la API:", e);
    cuerpoTabla.innerHTML = `<tr><td colspan="8" class="text-center text-danger">Error: ${e.message}</td></tr>`;
  }
}

btnVerResultados.addEventListener("click", cargarProcesos);

// Carga automática al abrir la página
cargarProcesos();