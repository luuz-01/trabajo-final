const { Router } = require('express');
const procesoRoutes = require('./proceso.routes');


const router = Router();

router.use('/procesos', procesoRoutes);

module.exports = router;