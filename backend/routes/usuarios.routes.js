const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const conexion = require("../database/conexion");
const authentication = require("../middlewares/authentication");
const authorization = require("../middlewares/authorization");

router.get("/", authentication, authorization("ADMIN"), async (req, res) => {
    try {
        const resultado = await conexion.query(`
            SELECT u.id, u.nombre, u.correo, r.nombre AS rol, r.id AS rol_id
            FROM usuarios u
            INNER JOIN roles r ON u.rol_id = r.id
            ORDER BY u.id;
        `);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.post("/", authentication, authorization("ADMIN"), async (req, res) => {
    try {
        const { nombre, correo, password, rol_id } = req.body;
        if (!nombre || !correo || !password) {
            return res.status(400).json({ mensaje: "Todos los campos son obligatorios." });
        }
        const existe = await conexion.query("SELECT id FROM usuarios WHERE correo = $1;", [correo]);
        if (existe.rows.length > 0) {
            return res.status(400).json({ mensaje: "El correo ya está registrado." });
        }
        const passwordEncriptada = await bcrypt.hash(password, 10);
        const resultado = await conexion.query(
            `INSERT INTO usuarios (nombre, correo, password, rol_id) VALUES ($1, $2, $3, $4) RETURNING id, nombre, correo, rol_id;`,
            [nombre, correo, passwordEncriptada, rol_id || 2]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.put("/:id", authentication, authorization("ADMIN"), async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, correo, rol_id } = req.body;
        const resultado = await conexion.query(
            `UPDATE usuarios SET nombre=$1, correo=$2, rol_id=$3 WHERE id=$4 RETURNING id, nombre, correo, rol_id;`,
            [nombre, correo, rol_id, id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.delete("/:id", authentication, authorization("ADMIN"), async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await conexion.query("DELETE FROM usuarios WHERE id=$1 RETURNING id, nombre;", [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Usuario no encontrado." });
        }
        res.status(200).json({ mensaje: "Usuario eliminado correctamente." });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;
