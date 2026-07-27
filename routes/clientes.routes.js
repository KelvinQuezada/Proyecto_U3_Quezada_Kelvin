const express = require("express");
const router = express.Router();
const conexion = require("../database/conexion");
const authentication = require("../middlewares/authentication");
const authorization = require("../middlewares/authorization");

router.get("/", authentication, async (req, res) => {
    try {
        const resultado = await conexion.query("SELECT * FROM clientes ORDER BY id;");
        res.status(200).json(resultado.rows);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/:id", authentication, async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await conexion.query("SELECT * FROM clientes WHERE id = $1;", [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Cliente no encontrado." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/buscar/:cedula", authentication, async (req, res) => {
    try {
        const { cedula } = req.params;
        const resultado = await conexion.query("SELECT * FROM clientes WHERE cedula = $1;", [cedula]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Cliente no encontrado por cédula." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.post("/", authentication, async (req, res) => {
    try {
        const { nombre, cedula, telefono, correo, direccion } = req.body;
        if (!nombre) {
            return res.status(400).json({ mensaje: "El nombre es obligatorio." });
        }
        const resultado = await conexion.query(
            `INSERT INTO clientes (nombre, cedula, telefono, correo, direccion)
             VALUES ($1, $2, $3, $4, $5) RETURNING *;`,
            [nombre, cedula || null, telefono || null, correo || null, direccion || null]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).json({ mensaje: "La cédula ya está registrada." });
        }
        res.status(500).json({ mensaje: error.message });
    }
});

router.put("/:id", authentication, async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, cedula, telefono, correo, direccion } = req.body;
        const resultado = await conexion.query(
            `UPDATE clientes SET nombre=$1, cedula=$2, telefono=$3, correo=$4, direccion=$5
             WHERE id=$6 RETURNING *;`,
            [nombre, cedula || null, telefono || null, correo || null, direccion || null, id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Cliente no encontrado." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.delete("/:id", authentication, authorization("ADMIN"), async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await conexion.query("DELETE FROM clientes WHERE id=$1 RETURNING *;", [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Cliente no encontrado." });
        }
        res.status(200).json({ mensaje: "Cliente eliminado correctamente." });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;
