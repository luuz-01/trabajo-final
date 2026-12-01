const { pool } = require("../config/database");

const ESTADOS_VALIDOS = ["Habilitado", "Deshabilitado"];

const validarCamposProceso = (
  { nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado } = {},
  esCreacion = true,
) => {
  const errores = [];

  if (!nombreProceso || String(nombreProceso).trim() === "") {
    errores.push("El nombre del proceso es obligatorio");
  }
  if (!fechaInicio || String(fechaInicio).trim() === "") {
    errores.push("La fecha de inicio es obligatoria");
  }
  if (!fechaFin || String(fechaFin).trim() === "") {
    errores.push("La fecha de fin es obligatoria");
  }
  if (
    anio === undefined ||
    anio === null ||
    String(anio).trim() === "" ||
    Number.isNaN(Number(anio))
  ) {
    errores.push("El año es obligatorio y debe ser numérico");
  }
  if (
    periodo === undefined ||
    periodo === null ||
    String(periodo).trim() === "" ||
    Number.isNaN(Number(periodo))
  ) {
    errores.push("El periodo es obligatorio y debe ser numérico");
  }
  if (!objetivo || String(objetivo).trim() === "") {
    errores.push("El objetivo es obligatorio");
  }

  if (estado !== undefined && estado !== null && String(estado).trim() !== "") {
    if (!ESTADOS_VALIDOS.includes(estado)) {
      errores.push("El estado debe ser 'Habilitado' o 'Deshabilitado'");
    }
  } else if (!esCreacion) {
    errores.push("El estado es obligatorio y debe ser 'Habilitado' o 'Deshabilitado'");
  }

  if (fechaInicio && fechaFin && String(fechaFin) < String(fechaInicio)) {
    errores.push("La fecha de fin no puede ser menor que la fecha de inicio");
  }

  return errores;
};

const listarProcesos = async (req, res) => {
  try {
    const [procesos] = await pool.query("SELECT * FROM procesos ORDER BY idProcesos");
    res.status(200).json({
      ok: true,
      total: procesos.length,
      data: procesos,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      ok: false,
      message: "Error interno en el servidor",
    });
  }
};

const obtenerProceso = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: "El ID no puede ser negativo, cero o inválido",
      });
    }

    const [registro] = await pool.execute("SELECT * FROM procesos WHERE idProcesos = ?", [id]);

    if (registro.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe el proceso",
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

// Devuelve procesos con sus candidatos, propuestas y conteo de votos
const listarProcesosConDetalle = async (req, res) => {
  try {
    const [procesos] = await pool.query("SELECT * FROM procesos ORDER BY idProcesos");
    const [candidatos] = await pool.query(`
      SELECT
        c.idCandidatos,
        c.idProcesos,
        c.idPersonas,
        c.slogan,
        p.nombres,
        p.apePaterno,
        p.apeMaterno,
        p.dni,
        COUNT(s.idsufragio) AS votos
      FROM candidatos c
      INNER JOIN personas p ON p.idPersonas = c.idPersonas
      LEFT JOIN sufragio s ON s.idCandidatos = c.idCandidatos AND s.idProcesos = c.idProcesos
      GROUP BY c.idCandidatos, c.idProcesos, c.idPersonas, c.slogan, p.nombres, p.apePaterno, p.apeMaterno, p.dni
      ORDER BY c.idCandidatos
    `);
    const [propuestas] = await pool.query("SELECT * FROM propuestas ORDER BY idPropuestas");

    const propuestasPorCandidato = new Map();
    for (const prop of propuestas) {
      if (!propuestasPorCandidato.has(prop.idCandidatos)) {
        propuestasPorCandidato.set(prop.idCandidatos, []);
      }
      propuestasPorCandidato.get(prop.idCandidatos).push(prop);
    }

    const candidatosPorProceso = new Map();
    for (const cand of candidatos) {
      const listaPropuestas = propuestasPorCandidato.get(cand.idCandidatos) || [];
      const candEnriquecido = {
        ...cand,
        nombreCompleto: `${cand.nombres} ${cand.apePaterno} ${cand.apeMaterno}`.trim(),
        propuestas: listaPropuestas,
      };
      if (!candidatosPorProceso.has(cand.idProcesos)) {
        candidatosPorProceso.set(cand.idProcesos, []);
      }
      candidatosPorProceso.get(cand.idProcesos).push(candEnriquecido);
    }

    const detalle = procesos.map((proc) => {
      const listaCandidatos = candidatosPorProceso.get(proc.idProcesos) || [];
      const totalVotos = listaCandidatos.reduce((acc, item) => acc + Number(item.votos || 0), 0);
      return {
        ...proc,
        totalVotos,
        candidatos: listaCandidatos,
      };
    });

    return res.status(200).json({
      ok: true,
      total: detalle.length,
      data: detalle,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({
      ok: false,
      message: "Error al obtener el detalle de los procesos",
    });
  }
};

const crearProceso = async (req, res) => {
  try {
    const datos = req.body && typeof req.body === "object" ? req.body : {};
    const errores = validarCamposProceso(datos, true);
    if (errores.length > 0) {
      return res.status(400).json({ ok: false, message: "Datos inválidos", errores });
    }

    const { nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado } = datos;
    const [result] = await pool.execute(
      `INSERT INTO procesos (nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        String(nombreProceso).trim(),
        fechaInicio,
        fechaFin,
        Number(anio),
        Number(periodo),
        String(objetivo).trim(),
        estado && ESTADOS_VALIDOS.includes(estado) ? estado : "Habilitado",
      ],
    );

    return res.status(201).json({
      ok: true,
      message: "Proceso creado correctamente",
      idProcesos: result.insertId,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok: false, message: "Error al crear el proceso" });
  }
};

// Regla de negocio: máximo 5 candidatos por proceso
const crearCandidato = async (req, res) => {
  try {
    const idProcesos = Number(req.params.id);
    const { idPersonas, slogan } = req.body || {};

    if (isNaN(idProcesos) || idProcesos <= 0 || !idPersonas || !slogan || !String(slogan).trim()) {
      return res.status(400).json({
        ok: false,
        message: "Debe indicar un proceso válido, idPersonas y slogan",
      });
    }

    const [conteo] = await pool.execute(
      "SELECT COUNT(*) AS total FROM candidatos WHERE idProcesos = ?",
      [idProcesos],
    );
    if (Number(conteo[0].total) >= 5) {
      return res.status(400).json({
        ok: false,
        message: "Solo se puede registrar un máximo de 5 candidatos por proceso",
      });
    }

    const [result] = await pool.execute(
      "INSERT INTO candidatos (idPersonas, idProcesos, slogan) VALUES (?, ?, ?)",
      [Number(idPersonas), idProcesos, String(slogan).trim()],
    );

    return res.status(201).json({
      ok: true,
      message: "Candidato registrado correctamente",
      idCandidatos: result.insertId,
    });
  } catch (e) {
    console.error(e);
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        message: "La persona ya está registrada como candidato en este proceso",
      });
    }
    return res.status(500).json({ ok: false, message: "Error al registrar candidato" });
  }
};

const crearPropuesta = async (req, res) => {
  try {
    const idCandidatos = Number(req.params.idCandidato);
    const { descripcion } = req.body || {};

    if (isNaN(idCandidatos) || idCandidatos <= 0 || !descripcion || !String(descripcion).trim()) {
      return res.status(400).json({
        ok: false,
        message: "Debe indicar un candidato válido y la descripción de la propuesta",
      });
    }

    const [result] = await pool.execute(
      "INSERT INTO propuestas (idCandidatos, descripcion) VALUES (?, ?)",
      [idCandidatos, String(descripcion).trim()],
    );

    return res.status(201).json({
      ok: true,
      message: "Propuesta registrada correctamente",
      idPropuestas: result.insertId,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok: false, message: "Error al registrar propuesta" });
  }
};

module.exports = {
  listarProcesos,
  obtenerProceso,
  listarProcesosConDetalle,
  crearProceso,
  crearCandidato,
  crearPropuesta,
};