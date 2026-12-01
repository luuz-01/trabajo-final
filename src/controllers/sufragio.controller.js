const { pool } = require("../config/database");

// Valida DNI, estado del proceso, vigencia de fecha y si ya sufragó en el proceso
const consultarElegibilidad = async (req, res) => {
  try {
    const dni = String(req.query.dni || "").trim();
    const idProcesos = Number(req.query.idProcesos);

    if (!/^\d{8}$/.test(dni)) {
      return res.status(400).json({
        ok: false,
        message: "Ingrese un número de DNI válido de 8 dígitos",
      });
    }

    if (isNaN(idProcesos) || idProcesos <= 0) {
      return res.status(400).json({
        ok: false,
        message: "Seleccione un proceso de elección válido",
      });
    }

    const [procesos] = await pool.execute(
      "SELECT * FROM procesos WHERE idProcesos = ? LIMIT 1",
      [idProcesos],
    );
    if (procesos.length === 0) {
      return res.status(404).json({ ok: false, message: "El proceso de elección no existe" });
    }

    const proceso = procesos[0];
    if (proceso.estado !== "Habilitado") {
      return res.status(403).json({
        ok: false,
        message: `El proceso "${proceso.nombreProceso}" se encuentra ${proceso.estado}. No se puede sufragar.`,
      });
    }

    const [personas] = await pool.execute(
      "SELECT idPersonas, nombres, apePaterno, apeMaterno, dni, estado FROM personas WHERE dni = ? LIMIT 1",
      [dni],
    );
    if (personas.length === 0) {
      return res.status(404).json({
        ok: false,
        message: "No existe un trabajador registrado con ese DNI",
      });
    }

    const persona = personas[0];
    if (persona.estado !== "activo") {
      return res.status(403).json({
        ok: false,
        message: "El trabajador figura como inactivo y no puede sufragar",
      });
    }

    const [votoPrevio] = await pool.execute(
      "SELECT idsufragio FROM sufragio WHERE idProcesos = ? AND idPersonas = ? LIMIT 1",
      [idProcesos, persona.idPersonas],
    );
    if (votoPrevio.length > 0) {
      return res.status(409).json({
        ok: false,
        message: "Usted ya emitió su voto en este proceso de elección",
      });
    }

    const [candidatos] = await pool.execute(
      `SELECT
        c.idCandidatos,
        c.slogan,
        p.nombres,
        p.apePaterno,
        p.apeMaterno
       FROM candidatos c
       INNER JOIN personas p ON p.idPersonas = c.idPersonas
       WHERE c.idProcesos = ?
       ORDER BY c.idCandidatos`,
      [idProcesos],
    );

    return res.status(200).json({
      ok: true,
      persona: {
        idPersonas: persona.idPersonas,
        dni: persona.dni,
        nombreCompleto: `${persona.nombres} ${persona.apePaterno} ${persona.apeMaterno}`.trim(),
      },
      proceso: {
        idProcesos: proceso.idProcesos,
        nombreProceso: proceso.nombreProceso,
        objetivo: proceso.objetivo,
      },
      candidatos: candidatos.map((c) => ({
        ...c,
        nombreCompleto: `${c.nombres} ${c.apePaterno} ${c.apeMaterno}`.trim(),
      })),
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ ok: false, message: "Error al validar elegibilidad" });
  }
};

// Registra el voto en la tabla sufragio
const registrarVoto = async (req, res) => {
  try {
    const dni = String(req.body?.dni || "").trim();
    const idProcesos = Number(req.body?.idProcesos);
    const idCandidatos = Number(req.body?.idCandidatos);

    if (!/^\d{8}$/.test(dni) || isNaN(idProcesos) || idProcesos <= 0 || isNaN(idCandidatos) || idCandidatos <= 0) {
      return res.status(400).json({
        ok: false,
        message: "Datos de sufragio incompletos o inválidos",
      });
    }

    const [procesos] = await pool.execute(
      "SELECT idProcesos, nombreProceso, estado FROM procesos WHERE idProcesos = ? LIMIT 1",
      [idProcesos],
    );
    if (procesos.length === 0) {
      return res.status(404).json({ ok: false, message: "Proceso no encontrado" });
    }
    if (procesos[0].estado !== "Habilitado") {
      return res.status(403).json({
        ok: false,
        message: `El proceso "${procesos[0].nombreProceso}" está ${procesos[0].estado}`,
      });
    }

    const [personas] = await pool.execute(
      "SELECT idPersonas, estado FROM personas WHERE dni = ? LIMIT 1",
      [dni],
    );
    if (personas.length === 0) {
      return res.status(404).json({ ok: false, message: "Trabajador no encontrado" });
    }
    if (personas[0].estado !== "activo") {
      return res.status(403).json({ ok: false, message: "Trabajador inactivo" });
    }

    const idPersonas = personas[0].idPersonas;

    await pool.execute(
      "INSERT INTO sufragio (idProcesos, idPersonas, idCandidatos) VALUES (?, ?, ?)",
      [idProcesos, idPersonas, idCandidatos],
    );

    return res.status(201).json({
      ok: true,
      message: "Su voto ha sido registrado exitosamente",
    });
  } catch (e) {
    console.error(e);
    if (e.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        ok: false,
        message: "Ya se registró un voto para este DNI en el proceso seleccionado",
      });
    }
    if (e.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        ok: false,
        message: "El candidato seleccionado no pertenece al proceso indicado",
      });
    }
    return res.status(500).json({ ok: false, message: "No se pudo registrar el voto" });
  }
};

module.exports = {
  consultarElegibilidad,
  registrarVoto,
};