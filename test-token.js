require('dotenv').config();
const jwt = require('jsonwebtoken');
const token = process.argv[2];
try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("Token VALIDO:", JSON.stringify(decoded, null, 2));
} catch (e) {
    console.log("Token INVALIDO:", e.message);
}
