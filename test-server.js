const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const conexion = require("./database/conexion");
const bcrypt = require("bcryptjs");
const generarToken = require("./config/jwt");

app.post("/test-login", async (req, res) => {
    try {
        const { correo, password } = req.body;
        console.log("1. Recibido:", correo, password);

        const consulta = `
            SELECT u.id, u.nombre, u.correo, u.password, r.nombre AS rol
            FROM usuarios u
            INNER JOIN roles r ON u.rol_id = r.id
            WHERE u.correo = $1;
        `;
        const resultado = await conexion.query(consulta, [correo]);
        console.log("2. Query OK, rows:", resultado.rows.length);

        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }

        const usuario = resultado.rows[0];
        console.log("3. Usuario:", usuario.nombre);

        const passwordCorrecta = await bcrypt.compare(password, usuario.password);
        console.log("4. Password correcta:", passwordCorrecta);

        if (!passwordCorrecta) {
            return res.status(401).json({ mensaje: "Contraseña incorrecta." });
        }

        const token = generarToken(usuario);
        delete usuario.password;

        res.status(200).json({ mensaje: "OK", token, usuario });
    } catch (error) {
        console.error("ERROR COMPLETO:", error);
        console.error("STACK:", error.stack);
        res.status(500).json({ mensaje: "Error interno del servidor.", detalle: error.message });
    }
});

app.listen(3001, () => console.log("Test server en puerto 3001"));
