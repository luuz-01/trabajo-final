const { Router } = require('express');
const {
    listarTrabajadores,
    obtenerTrabajador,
    crearTrabajador,
} = require('../controllers/personas.controller');

const router = Router();

router.get('/', listarTrabajadores);
router.post('/', crearTrabajador);
router.get('/:id', obtenerTrabajador);

module.exports = router;
