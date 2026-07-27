const express = require("express");
const router = express.Router();
const conexion = require("../database/conexion");
const authentication = require("../middlewares/authentication");
const authorization = require("../middlewares/authorization");

router.get("/", async (req, res) => {
    try {
        const { categoria_id, busqueda } = req.query;
        let consulta = `
            SELECT p.*, c.nombre AS categoria_nombre
            FROM productos p
            LEFT JOIN categorias c ON p.categoria_id = c.id
        `;
        const params = [];
        const condiciones = [];

        if (categoria_id) {
            params.push(categoria_id);
            condiciones.push(`p.categoria_id = $${params.length}`);
        }

        if (busqueda) {
            params.push(`%${busqueda}%`);
            condiciones.push(`(p.nombre ILIKE $${params.length} OR p.codigo_barras ILIKE $${params.length})`);
        }

        if (condiciones.length > 0) {
            consulta += " WHERE " + condiciones.join(" AND ");
        }

        consulta += " ORDER BY p.id;";

        const resultado = await conexion.query(consulta, params);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/bajo-stock", authentication, async (req, res) => {
    try {
        const resultado = await conexion.query(`
            SELECT p.*, c.nombre AS categoria_nombre
            FROM productos p
            LEFT JOIN categorias c ON p.categoria_id = c.id
            WHERE p.stock <= p.stock_minimo
            ORDER BY p.stock ASC;
        `);
        res.status(200).json(resultado.rows);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const resultado = await conexion.query(
            `SELECT p.*, c.nombre AS categoria_nombre
             FROM productos p
             LEFT JOIN categorias c ON p.categoria_id = c.id
             WHERE p.id = $1;`,
            [id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Producto no encontrado." });
        }
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.post("/", authentication, authorization("ADMIN", "BODEGUERO"), async (req, res) => {
    try {
        const { nombre, descripcion, precio_compra, precio_venta, stock, stock_minimo, imagen, categoria_id, codigo_barras, fecha_vencimiento } = req.body;
        const resultado = await conexion.query(
            `INSERT INTO productos (nombre, descripcion, precio_compra, precio_venta, stock, stock_minimo, imagen, categoria_id, codigo_barras, fecha_vencimiento)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *;`,
            [nombre, descripcion || null, precio_compra, precio_venta, stock || 0, stock_minimo || 5, imagen || null, categoria_id || null, codigo_barras || null, fecha_vencimiento || null]
        );
        res.status(201).json(resultado.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.put("/:id", authentication, authorization("ADMIN", "BODEGUERO"), async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, descripcion, precio_compra, precio_venta, stock, stock_minimo, imagen, categoria_id, codigo_barras, fecha_vencimiento } = req.body;
        const resultado = await conexion.query(
            `UPDATE productos SET nombre=$1, descripcion=$2, precio_compra=$3, precio_venta=$4,
             stock=$5, stock_minimo=$6, imagen=$7, categoria_id=$8, codigo_barras=$9, fecha_vencimiento=$10
             WHERE id=$11 RETURNING *;`,
            [nombre, descripcion || null, precio_compra, precio_venta, stock, stock_minimo || 5, imagen || null, categoria_id || null, codigo_barras || null, fecha_vencimiento || null, id]
        );
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Producto no encontrado." });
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
        const resultado = await conexion.query("DELETE FROM productos WHERE id = $1 RETURNING *;", [id]);
        if (resultado.rows.length === 0) {
            return res.status(404).json({ mensaje: "Producto no encontrado." });
        }
        res.status(200).json({ mensaje: "Producto eliminado correctamente." });
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;
