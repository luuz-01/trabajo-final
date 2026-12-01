const { Router } = require("express");
const {
  consultarElegibilidad,
  registrarVoto,
} = require("../controllers/sufragio.controller");

const router = Router();

router.get("/validar", consultarElegibilidad);
router.post("/votar", registrarVoto);

module.exports = router;