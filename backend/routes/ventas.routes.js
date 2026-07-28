const express = require("express");
const router = express.Router();
const conexion = require("../database/conexion");
const authentication = require("../middlewares/authentication");
const authorization = require("../middlewares/authorization");

router.get("/", authentication, async (req, res) => {
    try {
        const resultado = await conexion.query(`
            SELECT v.id, v.total, v.metodo_pago, v.estado, v.fecha,
                   c.nombre AS cliente_nombre,
                   u.nombre AS usuario_nombre
            FROM ventas v
            LEFT JOIN clientes c ON v.cliente_id = c.id
            INNER JOIN usuarios u ON v.usuario_id = u.id
            ORDER BY v.fecha DESC;
        `);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/:id", authentication, async (req, res) => {
    try {
        const { id } = req.params;
        const venta = await conexion.query(`
            SELECT v.*, c.nombre AS cliente_nombre, u.nombre AS usuario_nombre
            FROM ventas v
            LEFT JOIN clientes c ON v.cliente_id = c.id
            INNER JOIN usuarios u ON v.usuario_id = u.id
            WHERE v.id = $1;
        `, [id]);

        if (venta.rows.length === 0) {
            return res.status(404).json({ mensaje: "Venta no encontrada." });
        }

        const detalles = await conexion.query(`
            SELECT dv.*, p.nombre AS producto_nombre
            FROM detalle_ventas dv
            INNER JOIN productos p ON dv.producto_id = p.id
            WHERE dv.venta_id = $1;
        `, [id]);

        res.status(200).json({
            ...venta.rows[0],
            detalles: detalles.rows
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.post("/", authentication, async (req, res) => {
    try {
        const { cliente_id, usuario_id, total, metodo_pago, items } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ mensaje: "La venta debe tener al menos un producto." });
        }

        const userId = usuario_id || req.usuario.id;

        await conexion.query("BEGIN");

        const ventaResultado = await conexion.query(
            `INSERT INTO ventas (cliente_id, usuario_id, total, metodo_pago)
             VALUES ($1, $2, $3, $4) RETURNING *;`,
            [cliente_id || null, userId, total, metodo_pago || "efectivo"]
        );

        const ventaId = ventaResultado.rows[0].id;

        for (const item of items) {
            await conexion.query(
                `INSERT INTO detalle_ventas (venta_id, producto_id, cantidad, precio_unitario, subtotal)
                 VALUES ($1, $2, $3, $4, $5);`,
                [ventaId, item.producto_id, item.cantidad, item.precio_unitario, item.subtotal]
            );

            await conexion.query(
                `UPDATE productos SET stock = stock - $1 WHERE id = $2;`,
                [item.cantidad, item.producto_id]
            );
        }

        await conexion.query("COMMIT");

        res.status(201).json({
            mensaje: "Venta registrada correctamente.",
            venta: ventaResultado.rows[0]
        });
    } catch (error) {
        await conexion.query("ROLLBACK");
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/resumen/hoy", authentication, async (req, res) => {
    try {
        const resultado = await conexion.query(`
            SELECT
                COUNT(*) AS total_ventas,
                COALESCE(SUM(total), 0) AS total_ingresos,
                COALESCE(AVG(total), 0) AS promedio_venta
            FROM ventas
            WHERE DATE(fecha) = CURRENT_DATE;
        `);
        res.status(200).json(resultado.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

router.get("/estadisticas/mensuales", authentication, async (req, res) => {
    try {
        const resultado = await conexion.query(`
            SELECT
                DATE_TRUNC('day', fecha) AS dia,
                COUNT(*) AS num_ventas,
                SUM(total) AS ingresos
            FROM ventas
            WHERE fecha >= DATE_TRUNC('month', CURRENT_DATE)
            GROUP BY DATE_TRUNC('day', fecha)
            ORDER BY dia;
        `);
        res.status(200).json(resultado.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ mensaje: error.message });
    }
});

module.exports = router;
