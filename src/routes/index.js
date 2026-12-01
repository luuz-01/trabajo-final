const { Router } = require("express");
const procesoRoutes = require("./proceso.routes");
const trabajadoresRoutes = require("./trabajadores.routes");
const sufragioRoutes = require("./sufragio.routes");

const router = Router();

router.use("/procesos", procesoRoutes);
router.use("/trabajadores", trabajadoresRoutes);
router.use("/sufragio", sufragioRoutes);

module.exports = router;