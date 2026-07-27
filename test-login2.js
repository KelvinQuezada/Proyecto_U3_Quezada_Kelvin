require('dotenv').config();
const express = require("express");
const bcrypt = require("bcryptjs");
const conexion = require("./database/conexion");
const generarToken = require("./config/jwt");

async function testLogin() {
    try {
        const correo = "admin@farmacia.com";
        const password = "123456";

        console.log("1. Buscando usuario:", correo);
        const resultado = await conexion.query(
            "SELECT u.id, u.nombre, u.correo, u.password, r.nombre AS rol FROM usuarios u INNER JOIN roles r ON u.rol_id = r.id WHERE u.correo = $1",
            [correo]
        );
        console.log("2. Rows encontrados:", resultado.rows.length);

        const usuario = resultado.rows[0];
        console.log("3. Nombre:", usuario.nombre, "| Rol:", usuario.rol);

        console.log("4. Hash:", usuario.password);
        const passwordCorrecta = await bcrypt.compare(password, usuario.password);
        console.log("5. Password correcta:", passwordCorrecta);

        const token = generarToken(usuario);
        console.log("6. Token generado:", token.substring(0, 50) + "...");
        console.log("\nLOGIN EXITOSO");
    } catch (error) {
        console.error("\n=== ERROR ===");
        console.error("Mensaje:", error.message);
        console.error("Stack:", error.stack);
    } finally {
        process.exit();
    }
}

testLogin();
