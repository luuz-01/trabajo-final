const path = require("path");
const express = require("express");
const routes = require("./routes");

const app = express();

app.use(express.json());

// Servir archivos estáticos desde public/
app.use(express.static(path.join(__dirname, "..", "public")));

// Redirigir raíz a la interfaz web
app.get("/", (req, res) => {
  res.redirect("/test/index.html");
});

// Rutas API
app.use("/api", routes);

module.exports = app;