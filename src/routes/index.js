const { Router } = require('express');
const procesoRoutes = require('./proceso.routes');
const trabajadoresRoutes = require('./trabajadores.routes');


const router = Router();

router.use('/procesos', procesoRoutes);
router.use('/trabajadores', trabajadoresRoutes);

module.exports = router;
