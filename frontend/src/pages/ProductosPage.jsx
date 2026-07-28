import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Snackbar,
  Alert,
  Chip,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const ProductosPage = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    precio_compra: "",
    precio_venta: "",
    stock: "",
    stock_minimo: "5",
    imagen: "",
    categoria_id: "",
    codigo_barras: "",
    fecha_vencimiento: "",
  });
  const { isAdmin } = useAuth();

  const cargarDatos = async () => {
    try {
      const [prodRes, catRes] = await Promise.all([
        api.get("/productos"),
        api.get("/categorias"),
      ]);
      setProductos(prodRes.data);
      setCategorias(catRes.data);
    } catch {}
  };

  useEffect(() => {
    cargarDatos();
    const recargar = () => {
      if (document.visibilityState === "visible") {
        cargarDatos();
      }
    };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => {
      document.removeEventListener("visibilitychange", recargar);
      window.removeEventListener("focus", recargar);
    };
  }, []);

  const handleOpen = (producto = null) => {
    if (producto) {
      setEditingId(producto.id);
      setForm({
        nombre: producto.nombre,
        descripcion: producto.descripcion || "",
        precio_compra: producto.precio_compra,
        precio_venta: producto.precio_venta,
        stock: producto.stock,
        stock_minimo: producto.stock_minimo || 5,
        imagen: producto.imagen || "",
        categoria_id: producto.categoria_id || "",
        codigo_barras: producto.codigo_barras || "",
        fecha_vencimiento: producto.fecha_vencimiento?.split("T")[0] || "",
      });
    } else {
      setEditingId(null);
      setForm({
        nombre: "", descripcion: "", precio_compra: "", precio_venta: "",
        stock: "", stock_minimo: "5", imagen: "", categoria_id: "",
        codigo_barras: "", fecha_vencimiento: "",
      });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      const data = {
        ...form,
        precio_compra: parseFloat(form.precio_compra),
        precio_venta: parseFloat(form.precio_venta),
        stock: parseInt(form.stock) || 0,
        stock_minimo: parseInt(form.stock_minimo) || 5,
        categoria_id: form.categoria_id || null,
      };
      if (editingId) {
        await api.put(`/productos/${editingId}`, data);
        setSnackbar({ open: true, message: "Producto actualizado.", severity: "success" });
      } else {
        await api.post("/productos", data);
        setSnackbar({ open: true, message: "Producto creado.", severity: "success" });
      }
      setOpen(false);
      cargarDatos();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro de eliminar este producto?")) return;
    try {
      await api.delete(`/productos/${id}`);
      setSnackbar({ open: true, message: "Producto eliminado.", severity: "success" });
      cargarDatos();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Productos
        </Typography>
        {(isAdmin || true) && (
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
            Nuevo Producto
          </Button>
        )}
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Categoría</TableCell>
              <TableCell align="right">P. Compra</TableCell>
              <TableCell align="right">P. Venta</TableCell>
              <TableCell align="center">Stock</TableCell>
              <TableCell>Código</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {productos.map((p) => (
              <TableRow key={p.id} hover>
                <TableCell>{p.id}</TableCell>
                <TableCell>{p.nombre}</TableCell>
                <TableCell>{p.categoria_nombre || "-"}</TableCell>
                <TableCell align="right">${Number(p.precio_compra).toFixed(2)}</TableCell>
                <TableCell align="right">${Number(p.precio_venta).toFixed(2)}</TableCell>
                <TableCell align="center">
                  <Chip
                    label={p.stock}
                    color={p.stock <= (p.stock_minimo || 5) ? "error" : "success"}
                    size="small"
                  />
                </TableCell>
                <TableCell>{p.codigo_barras || "-"}</TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={() => handleOpen(p)}>
                    <Edit fontSize="small" />
                  </IconButton>
                  {isAdmin && (
                    <IconButton size="small" color="error" onClick={() => handleDelete(p.id)}>
                      <Delete fontSize="small" />
                    </IconButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>{editingId ? "Editar Producto" : "Nuevo Producto"}</DialogTitle>
        <DialogContent>
          <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, mt: 1 }}>
            <TextField label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} fullWidth required />
            <TextField label="Código de barras" value={form.codigo_barras} onChange={(e) => setForm({ ...form, codigo_barras: e.target.value })} fullWidth />
            <TextField label="Descripción" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} fullWidth multiline rows={2} sx={{ gridColumn: "span 2" }} />
            <TextField label="Precio compra" type="number" value={form.precio_compra} onChange={(e) => setForm({ ...form, precio_compra: e.target.value })} fullWidth required />
            <TextField label="Precio venta" type="number" value={form.precio_venta} onChange={(e) => setForm({ ...form, precio_venta: e.target.value })} fullWidth required />
            <TextField label="Stock" type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} fullWidth required />
            <TextField label="Stock mínimo" type="number" value={form.stock_minimo} onChange={(e) => setForm({ ...form, stock_minimo: e.target.value })} fullWidth />
            <TextField label="Categoría" select value={form.categoria_id} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })} fullWidth>
              <MenuItem value="">Sin categoría</MenuItem>
              {categorias.map((c) => (
                <MenuItem key={c.id} value={c.id}>{c.nombre}</MenuItem>
              ))}
            </TextField>
            <TextField label="Fecha vencimiento" type="date" value={form.fecha_vencimiento} onChange={(e) => setForm({ ...form, fecha_vencimiento: e.target.value })} fullWidth InputLabelProps={{ shrink: true }} />
            <TextField label="URL imagen" value={form.imagen} onChange={(e) => setForm({ ...form, imagen: e.target.value })} fullWidth sx={{ gridColumn: "span 2" }} />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancelar</Button>
          <Button variant="contained" onClick={handleSave}>{editingId ? "Actualizar" : "Crear"}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default ProductosPage;
