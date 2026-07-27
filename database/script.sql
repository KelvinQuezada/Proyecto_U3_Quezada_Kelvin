DROP TABLE IF EXISTS detalle_ventas CASCADE;
DROP TABLE IF EXISTS ventas CASCADE;
DROP TABLE IF EXISTS productos CASCADE;
DROP TABLE IF EXISTS categorias CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS roles CASCADE;

CREATE TABLE roles (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(20) NOT NULL UNIQUE
);

CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nombre TEXT NOT NULL,
    correo TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    rol_id INTEGER NOT NULL DEFAULT 2,
    CONSTRAINT fk_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
);

CREATE TABLE categorias (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT
);

CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    cedula VARCHAR(20) UNIQUE,
    telefono VARCHAR(20),
    correo TEXT,
    direccion TEXT
);

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio_compra NUMERIC(10,2) NOT NULL,
    precio_venta NUMERIC(10,2) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    stock_minimo INTEGER DEFAULT 5,
    imagen TEXT,
    categoria_id INTEGER,
    codigo_barras VARCHAR(50),
    fecha_vencimiento DATE,
    CONSTRAINT fk_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE ventas (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER,
    usuario_id INTEGER NOT NULL,
    total NUMERIC(10,2) NOT NULL,
    metodo_pago VARCHAR(20) DEFAULT 'efectivo',
    estado VARCHAR(20) DEFAULT 'completada',
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_cliente FOREIGN KEY (cliente_id) REFERENCES clientes(id),
    CONSTRAINT fk_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

CREATE TABLE detalle_ventas (
    id SERIAL PRIMARY KEY,
    venta_id INTEGER NOT NULL,
    producto_id INTEGER NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario NUMERIC(10,2) NOT NULL,
    subtotal NUMERIC(10,2) NOT NULL,
    CONSTRAINT fk_venta FOREIGN KEY (venta_id) REFERENCES ventas(id),
    CONSTRAINT fk_producto FOREIGN KEY (producto_id) REFERENCES productos(id)
);

INSERT INTO roles (nombre) VALUES ('ADMIN'), ('CAJERO'), ('BODEGUERO');

-- Password de todos: 123456
INSERT INTO usuarios (nombre, correo, password, rol_id) VALUES
('Admin', 'admin@farmacia.com', '$2b$10$dMychlx2xidpoGCTbjEu8eJA838ST8IqQaTTudO8GunAr1Mv3FQC6', 1),
('Cajero', 'cajero@farmacia.com', '$2b$10$dMychlx2xidpoGCTbjEu8eJA838ST8IqQaTTudO8GunAr1Mv3FQC6', 2),
('Bodeguero', 'bodeguero@farmacia.com', '$2b$10$dMychlx2xidpoGCTbjEu8eJA838ST8IqQaTTudO8GunAr1Mv3FQC6', 3);

INSERT INTO categorias (nombre, descripcion) VALUES
('Analgésicos', 'Medicamentos para el dolor'),
('Antibióticos', 'Medicamentos contra infecciones'),
('Vitaminas', 'Suplementos vitamínicos'),
('Dermatológicos', 'Medicamentos para la piel'),
('Gastrointestinales', 'Medicamentos para el estómago'),
('Respiratorios', 'Medicamentos para vías respiratorias'),
('Cardiovasculares', 'Medicamentos para el corazón'),
('Otros', 'Otros medicamentos y productos');

INSERT INTO productos (nombre, descripcion, precio_compra, precio_venta, stock, stock_minimo, categoria_id, codigo_barras, fecha_vencimiento) VALUES
('Paracetamol 500mg', 'Analgésico y antipirético', 0.30, 0.75, 200, 20, 1, '7501234567890', '2027-12-31'),
('Ibuprofeno 400mg', 'Antiinflamatorio no esteroideo', 0.50, 1.20, 150, 15, 1, '7501234567891', '2027-06-30'),
('Amoxicilina 500mg', 'Antibiótico de amplio espectro', 0.80, 2.00, 100, 10, 2, '7501234567892', '2027-03-15'),
('Azitromicina 500mg', 'Antibiótico macrólido', 1.00, 2.50, 80, 10, 2, '7501234567893', '2027-09-30'),
('Vitamina C 1000mg', 'Suplemento vitamínico', 0.40, 1.00, 300, 30, 3, '7501234567894', '2028-01-15'),
('Vitamina D3 2000UI', 'Suplemento de vitamina D', 0.60, 1.50, 250, 25, 3, '7501234567895', '2028-06-30'),
('Crema Hidratante', 'Crema para piel seca', 1.50, 3.50, 60, 5, 4, '7501234567896', '2027-12-31'),
('Omeprazol 20mg', 'Protector gástrico', 0.45, 1.10, 180, 20, 5, '7501234567897', '2027-08-15'),
('Ambroxol 30mg', 'Mucolítico para tos', 0.35, 0.90, 120, 15, 6, '7501234567898', '2027-11-30'),
('Losartán 50mg', 'Antihipertensivo', 0.55, 1.30, 90, 10, 7, '7501234567899', '2027-05-31'),
('Dipirona 500mg', 'Analgésico y antipirético', 0.25, 0.65, 220, 20, 1, '7501234567900', '2027-10-31'),
('Cetirizina 10mg', 'Antialérgico', 0.40, 1.00, 140, 15, 8, '7501234567901', '2027-07-31');
