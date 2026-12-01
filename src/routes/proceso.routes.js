const { Router } = require("express");
const {
  listarProcesos,
  obtenerProceso,
  listarProcesosConDetalle,
  crearProceso,
  crearCandidato,
  crearPropuesta,
} = require("../controllers/procesos.controller");

const router = Router();

router.get("/", listarProcesos);
router.get("/detalle", listarProcesosConDetalle);
router.get("/:id", obtenerProceso);
router.post("/", crearProceso);
router.post("/:id/candidatos", crearCandidato);
router.post("/candidatos/:idCandidato/propuestas", crearPropuesta);

module.exports = router;