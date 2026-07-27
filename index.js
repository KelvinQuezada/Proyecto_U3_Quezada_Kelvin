const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors({
    origin: [
        "http://localhost:5173",
        "http://localhost:4173",
        "http://localhost:80",
        "http://localhost"
    ],
    credentials: true
}));

const PUERTO = process.env.PUERTO || 3000;

app.use(express.json());

app.use("/auth", require("./routes/auth.routes"));
app.use("/usuarios", require("./routes/usuarios.routes"));
app.use("/productos", require("./routes/productos.routes"));
app.use("/ventas", require("./routes/ventas.routes"));
app.use("/categorias", require("./routes/categorias.routes"));
app.use("/clientes", require("./routes/clientes.routes"));

app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(PUERTO, "0.0.0.0", () => {
    console.log("Servidor ejecutándose en el puerto " + PUERTO);
});
