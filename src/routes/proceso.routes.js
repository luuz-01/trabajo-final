const { Router } = require('express');
const { 
    listarProcesos, 
    obtenerProceso, 
    crearProceso, 
    actualizarProceso, 
    eliminarProceso 
} = require('../controllers/procesos.controller');

const router = Router();

router.get('/', listarProcesos);
router.get('/:id', obtenerProceso);
router.post('/', crearProceso);
router.put('/:id', actualizarProceso);
router.delete('/:id', eliminarProceso);

module.exports = router;