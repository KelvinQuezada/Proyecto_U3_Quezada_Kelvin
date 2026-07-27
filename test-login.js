require('dotenv').config();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  database: process.env.DB_DATABASE,
  password: process.env.DB_PASSWORD,
});

async function test() {
  try {
    const r = await pool.query(
      "SELECT u.id, u.nombre, u.correo, u.password, r.nombre AS rol FROM usuarios u INNER JOIN roles r ON u.rol_id = r.id WHERE u.correo = $1",
      ['admin@farmacia.com']
    );
    const user = r.rows[0];
    if (!user) { console.log("Usuario no encontrado"); return; }
    console.log("Usuario:", user.nombre, "| Rol:", user.rol);
    console.log("Hash:", user.password);

    const ok = await bcrypt.compare("123456", user.password);
    console.log("Password 123456 correcta:", ok);

    if (ok) {
      const token = jwt.sign({ id: user.id, nombre: user.nombre, rol: user.rol }, process.env.JWT_SECRET, { expiresIn: "1h" });
      console.log("Token:", token);
    }
  } catch (e) {
    console.error("ERROR:", e.message);
  } finally {
    pool.end();
  }
}

test();
