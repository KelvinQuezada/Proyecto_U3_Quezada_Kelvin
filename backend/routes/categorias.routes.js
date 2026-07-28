const express = require("express");
const router = express.Router();
const conexion = require("../database/conexion");
const authentication = require("../middlewares/authentication");
const authorization = require("../middlewares/authorization");

router.get("/", async (req, res) => {
    try {
        const resultado = await conexion.query("SELECT * FROM categorias ORDER BY id;");
        res.status(200).json(resultado.rows);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await conexion.query("SELECT * FROM categorias WHERE id = $1;", [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Categoría no encontrada." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.post("/", authentication, authorization("ADMIN", "BODEGUERO"), async (req, res) => {
    try {
        const { nombre, descripcion } = req.body;
        if (!nombre) {
            return res.status(400).json({ mensaje: "El nombre es obligatorio." });
        }
        const resultado = await conexion.query(
            `INSERT INTO categorias (nombre, descripcion) VALUES ($1, $2) RETURNING *;`,
            [nombre, descripcion || null]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        if (error.code === "23505") {
            return res.status(400).json({ mensaje: "La categoría ya existe." });
        }
        res.status(500).json({ mensaje: error.message });
    }
});

router.put("/:id", authentication, authorization("ADMIN", "BODEGUERO"), async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion } = req.body;
        const resultado = await conexion.query(
            `UPDATE categorias SET nombre=$1, descripcion=$2 WHERE id=$3 RETURNING *;`,
            [nombre, descripcion || null, id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Categoría no encontrada." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.delete("/:id", authentication, authorization("ADMIN"), async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await conexion.query("DELETE FROM categorias WHERE id=$1 RETURNING *;", [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Categoría no encontrada." });
        }
        res.status(200).json({ mensaje: "Categoría eliminada correctamente." });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;
