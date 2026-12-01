const API_TRABAJADORES = "/api/trabajadores";

const cuerpoTabla = document.getElementById("cuerpoTabla");
const btnVerResultados = document.getElementById("btnVerResultados");
const formTrabajador = document.getElementById("formTrabajador");
const mensajeFormulario = document.getElementById("mensajeFormulario");
const btnGuardarTrabajador = document.getElementById("btnGuardarTrabajador");

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, (caracter) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[caracter]);
}

function formatearFecha(fecha) {
  if (!fecha) return "";
  return escaparHTML(String(fecha).split("T")[0]);
}

function dibujarTrabajadores(trabajadores) {
  if (!Array.isArray(trabajadores) || trabajadores.length === 0) {
    cuerpoTabla.innerHTML = '<tr><td colspan="9" class="text-center">No hay personas registradas</td></tr>';
    return;
  }

  cuerpoTabla.innerHTML = trabajadores.map((persona) => `
    <tr>
      <td>${escaparHTML(persona.idPersonas)}</td>
      <td>${escaparHTML(persona.nombres)}</td>
      <td>${escaparHTML(persona.apeMaterno)}</td>
      <td>${escaparHTML(persona.apePaterno)}</td>
      <td>${escaparHTML(persona.dni)}</td>
      <td>${escaparHTML(persona.genero)}</td>
      <td>${formatearFecha(persona.fecha_nacimiento)}</td>
      <td>${escaparHTML(persona.tipo_contrato)}</td>
      <td>${escaparHTML(persona.estado)}</td>
    </tr>
  `).join("");
}

async function cargarTrabajadores() {
  if (!cuerpoTabla) return;

  cuerpoTabla.innerHTML = '<tr><td colspan="9" class="text-center">Cargando personas...</td></tr>';

  try {
    const respuesta = await fetch(API_TRABAJADORES);
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      throw new Error(resultado.message || `Error HTTP: ${respuesta.status}`);
    }

    const personas = Array.isArray(resultado) ? resultado : resultado.data;
    if (!Array.isArray(personas)) {
      throw new Error("La API no devolvió una lista de personas.");
    }

    dibujarTrabajadores(personas);
  } catch (error) {
    console.error("Error al consultar trabajadores:", error);
    cuerpoTabla.innerHTML = `<tr><td colspan="9" class="text-center text-danger">Error: ${escaparHTML(error.message)}</td></tr>`;
  }
}

async function guardarTrabajador(evento) {
  evento.preventDefault();
  mensajeFormulario.textContent = "";
  btnGuardarTrabajador.disabled = true;

  const datos = Object.fromEntries(new FormData(formTrabajador).entries());

  try {
    const respuesta = await fetch(API_TRABAJADORES, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(datos),
    });
    const resultado = await respuesta.json();

    if (!respuesta.ok) {
      const detalle = Array.isArray(resultado.errores)
        ? resultado.errores.join(". ")
        : resultado.message;
      throw new Error(detalle || `Error HTTP: ${respuesta.status}`);
    }

    mensajeFormulario.className = "mb-3 alert alert-success";
    mensajeFormulario.textContent = `${resultado.message}. ID: ${resultado.idPersonas}`;
    formTrabajador.reset();
    await cargarTrabajadores();
  } catch (error) {
    mensajeFormulario.className = "mb-3 alert alert-danger";
    mensajeFormulario.textContent = error.message;
  } finally {
    btnGuardarTrabajador.disabled = false;
  }
}

btnVerResultados?.addEventListener("click", cargarTrabajadores);
formTrabajador?.addEventListener("submit", guardarTrabajador);
cargarTrabajadores();
