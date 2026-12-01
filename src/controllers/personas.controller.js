const { pool } = require("../config/database");

// Valores permitidos según los ENUM de la tabla personas
const GENEROS_VALIDOS = ["M", "F", "Prefiero no decirlo"];
const CONTRATOS_VALIDOS = ["directo", "tercero"];
const ESTADOS_VALIDOS = ["activo", "inactivo"];

// Validación de campos basada exactamente en la tabla personas
const validarCampos = (
  {
    nombres,
    apeMaterno,
    apePaterno,
    dni,
    genero,
    fecha_nacimiento,
    tipo_contrato,
    estado,
  } = {},
  esCreacion = true,
) => {
  const errores = [];

  if (!nombres || String(nombres).trim() === "") {
    errores.push("Los nombres son obligatorios");
  }
  if (!apeMaterno || String(apeMaterno).trim() === "") {
    errores.push("El apellido materno es obligatorio");
  }
  if (!apePaterno || String(apePaterno).trim() === "") {
    errores.push("El apellido paterno es obligatorio");
  }

  // Validación de DNI
  if (!dni || String(dni).trim() === "") {
    errores.push("El DNI es obligatorio");
  } else if (!/^\d{8}$/.test(String(dni).trim())) {
    errores.push("El DNI debe contener exactamente 8 dígitos numéricos");
  }

  // Validación de género
  if (!genero || !GENEROS_VALIDOS.includes(genero)) {
    errores.push("El género debe ser 'M', 'F' o 'Prefiero no decirlo'");
  }

  // Validación de fecha de nacimiento
  if (!fecha_nacimiento || String(fecha_nacimiento).trim() === "") {
    errores.push("La fecha de nacimiento es obligatoria");
  } else if (isNaN(Date.parse(fecha_nacimiento))) {
    errores.push("La fecha de nacimiento no es válida");
  } else if (new Date(fecha_nacimiento) > new Date()) {
    errores.push("La fecha de nacimiento no puede ser futura");
  }

  // Validación de tipo de contrato
  if (!tipo_contrato || !CONTRATOS_VALIDOS.includes(tipo_contrato)) {
    errores.push("El tipo de contrato debe ser 'directo' o 'tercero'");
  }

  // En creación, si no envían estado, se utiliza 'activo' por defecto
  if (estado !== undefined && estado !== null && String(estado).trim() !== "") {
    if (!ESTADOS_VALIDOS.includes(estado)) {
      errores.push("El estado debe ser 'activo' o 'inactivo'");
    }
  } else if (!esCreacion) {
    errores.push("El estado es obligatorio y debe ser 'activo' o 'inactivo'");
  }

  return errores;
};

// LISTAR TRABAJADORES
const listarTrabajadores = async (req, res) => {
  try {
    const [trabajadores] = await pool.query(
      "SELECT * FROM personas ORDER BY idPersonas",
    );

    res.status(200).json({
      ok: true,
      total: trabajadores.length,
      data: trabajadores,
    });
  } catch (e) {
    console.error(e);

    res.status(500).json({
      ok: false,
      message: "Error interno en el servidor",
    });
  }
};

// OBTENER TRABAJADOR POR ID
const obtenerTrabajador = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El ID no puede ser negativo, cero o inválido",
      });
    }

    const [registro] = await pool.execute(
      "SELECT * FROM personas WHERE idPersonas = ?",
      [id],
    );

    if (registro.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el trabajador",
      });
    }

    res.status(200).json({
      ok: true,
      data: registro[0],
    });
  } catch (e) {
    console.error(e);

    res.status(500).json({
      ok: false,
      message: "Error interno en el servidor",
    });
  }
};

const crearTrabajador = async (req, res) => {
  try {
    const datos = req.body && typeof req.body === "object" ? req.body : {};
    const errores = validarCampos(datos, true);

    if (errores.length > 0) {
      return res
        .status(400)
        .json({
          ok: false,
          message: "Revisa los datos del trabajador",
          errores,
        });
    }

    const {
      nombres,
      apeMaterno,
      apePaterno,
      dni,
      genero,
      fecha_nacimiento,
      tipo_contrato,
      estado,
    } = datos;
    const dniLimpio = String(dni).trim();
    const [existente] = await pool.execute(
      "SELECT idPersonas FROM personas WHERE dni = ? LIMIT 1",
      [dniLimpio],
    );

    if (existente.length > 0) {
      return res
        .status(409)
        .json({
          ok: false,
          message: "Ya existe una persona registrada con ese DNI",
        });
    }

    const [resultado] = await pool.execute(
      `INSERT INTO personas
        (nombres, apeMaterno, apePaterno, dni, genero, fecha_nacimiento, tipo_contrato, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        String(nombres).trim(),
        String(apeMaterno).trim(),
        String(apePaterno).trim(),
        dniLimpio,
        genero,
        fecha_nacimiento,
        tipo_contrato,
        estado && String(estado).trim() !== "" ? estado : "activo",
      ],
    );

    return res.status(201).json({
      ok: true,
      message: "Trabajador registrado correctamente",
      idPersonas: resultado.insertId,
    });
  } catch (e) {
    console.error(e);
    return res
      .status(500)
      .json({ ok: false, message: "No se pudo registrar el trabajador" });
  }
};

module.exports = {
  listarTrabajadores,
  obtenerTrabajador,
  crearTrabajador,
};
