const { pool } = require('../config/database');

const ESTADOS_VALIDOS = ['Habilitado', 'Deshabilitado'];

// Validación de campos basada exactamente en la tabla procesos
const validarCampos = ({ nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado } = {}, esCreacion = true) => {
  const errores = [];

  if (!nombreProceso || String(nombreProceso).trim() === '') {
    errores.push('El nombre del proceso es obligatorio');
  }
  if (!fechaInicio || String(fechaInicio).trim() === '') {
    errores.push('La fecha de inicio es obligatoria');
  }
  if (!fechaFin || String(fechaFin).trim() === '') {
    errores.push('La fecha de fin es obligatoria');
  }
  if (anio === undefined || anio === null || String(anio).trim() === '' || Number.isNaN(Number(anio))) {
    errores.push('El año es obligatorio y debe ser numérico');
  }
  if (periodo === undefined || periodo === null || String(periodo).trim() === '' || Number.isNaN(Number(periodo))) {
    errores.push('El periodo es obligatorio y debe ser numérico');
  }
  if (!objetivo || String(objetivo).trim() === '') {
    errores.push('El objetivo es obligatorio');
  }

  // En creación, si no envían estado, MySQL aplica 'Habilitado' por defecto
  if (estado !== undefined && estado !== null && String(estado).trim() !== '') {
    if (!ESTADOS_VALIDOS.includes(estado)) {
      errores.push("El estado debe ser 'Habilitado' o 'Deshabilitado'");
    }
  } else if (!esCreacion) {
    errores.push("El estado es obligatorio y debe ser 'Habilitado' o 'Deshabilitado'");
  }

  // Validación básica de rango de fechas si ambas vienen informadas
  if (fechaInicio && fechaFin && String(fechaFin) < String(fechaInicio)) {
    errores.push('La fecha de fin no puede ser menor que la fecha de inicio');
  }

  return errores;
};

const listarProcesos = async (req, res) => {
  try {
    const [procesos] = await pool.query('SELECT * FROM procesos ORDER BY idProcesos');
    res.status(200).json({
      ok: true,
      total: procesos.length,
      data: procesos
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    });
  }
};

const obtenerProceso = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'El ID no puede ser negativo, cero o inválido'
      });
    }

    const [registro] = await pool.execute('SELECT * FROM procesos WHERE idProcesos = ?', [id]);

    if (registro.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'No existe el proceso'
      });
    }

    res.status(200).json({
      ok: true,
      data: registro[0]
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    });
  }
};

const crearProceso = async (req, res) => {
  try {
    const errores = validarCampos(req.body, true);
    if (errores.length > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Verificar los datos solicitados',
        errores
      });
    }

    const { nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado } = req.body;

    // Si no envían estado, usamos 'Habilitado' por defecto para mantener consistencia con la BD
    const estadoFinal = estado && String(estado).trim() !== '' ? estado : 'Habilitado';

    const consulta = `
      INSERT INTO procesos
        (nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const [registro] = await pool.execute(consulta, [
      String(nombreProceso).trim(),
      fechaInicio,
      fechaFin,
      Number(anio),
      Number(periodo),
      String(objetivo).trim(),
      estadoFinal
    ]);

    res.status(201).json({
      ok: true,
      id: registro.insertId
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    });
  }
};

const actualizarProceso = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'El id no puede ser negativo, cero o inválido'
      });
    }

    const errores = validarCampos(req.body, false);
    if (errores.length > 0) {
      return res.status(400).json({
        ok: false,
        message: 'Verificar los datos solicitados',
        errores
      });
    }

    const [existe] = await pool.execute('SELECT idProcesos FROM procesos WHERE idProcesos = ?', [id]);
    if (existe.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'El ID no existe'
      });
    }

    const { nombreProceso, fechaInicio, fechaFin, anio, periodo, objetivo, estado } = req.body;

    // Nota: tu tabla procesos no tiene columna updated_at, por lo que no se incluye en el SET
    const consulta = `
      UPDATE procesos
      SET nombreProceso = ?, fechaInicio = ?, fechaFin = ?, anio = ?, periodo = ?, objetivo = ?, estado = ?
      WHERE idProcesos = ?
    `;

    const [resultado] = await pool.execute(consulta, [
      String(nombreProceso).trim(),
      fechaInicio,
      fechaFin,
      Number(anio),
      Number(periodo),
      String(objetivo).trim(),
      estado,
      id
    ]);

    res.status(200).json({
      ok: true,
      message: 'Proceso actualizado correctamente',
      filasAfectadas: resultado.affectedRows
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    });
  }
};

const eliminarProceso = async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'ID inválido'
      });
    }

    const [resultado] = await pool.execute('DELETE FROM procesos WHERE idProcesos = ?', [id]);

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        ok: false,
        message: 'El ID no existe'
      });
    }

    res.status(200).json({
      ok: true,
      message: 'Proceso eliminado correctamente'
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    });
  }
};

module.exports = {
  listarProcesos,
  obtenerProceso,
  crearProceso,
  actualizarProceso,
  eliminarProceso
};