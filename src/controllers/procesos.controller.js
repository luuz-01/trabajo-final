const { pool } = require('../config/database');

// Validación de campos basada exactamente en tu tabla MySQL
const validarCampos = ({ nombreProceso, fechaInicio, fechaFin, anio, periodo  } = {}) => {
  const errores = []
  if (!nombreProceso || nombreProceso.trim() === '') errores.push('El nombre del proceso es obligatorio')
  if (!fechaInicio || fechaInicio.trim() === '') errores.push('La fecha de inicio es obligatoria')
  if (!fechaFin || fechaFin.trim() === '') errores.push('La fecha de fin es obligatoria')
  if (!anio || anio.trim() === '') errores.push('El año es obligatorio')
  if (!periodo || periodo.trim() === '') errores.push('El período es obligatorio')
  if (!telefono || telefono.trim() === '') errores.push('El teléfono es obligatorio')
  if (!direccion || direccion.trim() === '') errores.push('La dirección es obligatoria')
  if (!email || email.trim() === '') errores.push('El correo electrónico es obligatorio')
    
  return errores  
}

const listarClientes = async (req, res) => {
  try {
    const [clientes] = await pool.query('SELECT * FROM clientes ORDER BY id')
    res.status(200).json({
      ok: true,
      total: clientes.length,
      data: clientes
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    })
  }
}

const obtenerCliente = async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (isNaN(id) || id <= 0) {
      return res.status(400).json({
        ok: false,
        message: 'El ID no puede ser negativo, cero o inválido'
      })
    }

    const [registro] = await pool.execute(`SELECT * FROM clientes WHERE id = ?`, [id])

    if (registro.length === 0) {
      return res.status(404).json({
        ok: false,
        message: 'No existe el cliente'
      })
    }

    res.status(200).json({
      ok: true,
      data: registro[0]
    })
  } catch (e) {
    console.error(e)
    res.status(500).json({
      ok: false,
      message: 'Error interno en el servidor'
    })
  }
}