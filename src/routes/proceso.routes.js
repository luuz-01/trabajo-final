const { Router } = require('express');
const { 
    listarProcesos, 
    obtenerProceso, 

} = require('../controllers/procesos.controller');

const router = Router();

router.get('/', listarProcesos);
router.get('/:id', obtenerProceso);


module.exports = router;