// Minimal test to check Express 5 login
require('dotenv').config();
const express = require("express");
const bcrypt = require("bcryptjs");
const conexion = require("./database/conexion");
const generarToken = require("./config/jwt");

const app = express();
app.use(express.json());

app.post("/auth/login", async (req, res) => {
    try {
        const { correo, password } = req.body;
        console.log("LOGIN:", correo);
        const resultado = await conexion.query(
            "SELECT u.id, u.nombre, u.correo, u.password, r.nombre AS rol FROM usuarios u INNER JOIN roles r ON u.rol_id = r.id WHERE u.correo = $1",
            [correo]
        );
        if (resultado.rows.length === 0) return res.status(404).json({ mensaje: "No encontrado" });
        const usuario = resultado.rows[0];
        console.log("Comparing:", password, "vs", usuario.password.substring(0, 20));
        const ok = await bcrypt.compare(password, usuario.password);
        console.log("Match:", ok);
        if (!ok) return res.status(401).json({ mensaje: "Contraseña incorrecta." });
        const token = generarToken(usuario);
        delete usuario.password;
        res.json({ token, usuario });
    } catch (error) {
        console.error("CATCH ERROR:", error.message);
        console.error(error.stack);
        res.status(500).json({ mensaje: error.message });
    }
});

const server = app.listen(3000, () => {
    console.log("Test Express 5 server on 3000");
});

process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION:', err);
});
