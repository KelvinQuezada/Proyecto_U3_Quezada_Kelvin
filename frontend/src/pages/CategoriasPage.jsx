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
  Snackbar,
  Alert,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import api from "../services/api";

const CategoriasPage = () => {
  const [categorias, setCategorias] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [form, setForm] = useState({ nombre: "", descripcion: "" });

  useEffect(() => {
    cargarCategorias();
    const recargar = () => { if (document.visibilityState === "visible") cargarCategorias(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, []);

  const cargarCategorias = async () => {
    try {
      const res = await api.get("/categorias");
      setCategorias(res.data);
    } catch {}
  };

  const handleOpen = (cat = null) => {
    if (cat) {
      setEditingId(cat.id);
      setForm({ nombre: cat.nombre, descripcion: cat.descripcion || "" });
    } else {
      setEditingId(null);
      setForm({ nombre: "", descripcion: "" });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await api.put(`/categorias/${editingId}`, form);
        setSnackbar({ open: true, message: "Categoría actualizada.", severity: "success" });
      } else {
        await api.post("/categorias", form);
        setSnackbar({ open: true, message: "Categoría creada.", severity: "success" });
      }
      setOpen(false);
      cargarCategorias();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro?")) return;
    try {
      await api.delete(`/categorias/${id}`);
      setSnackbar({ open: true, message: "Categoría eliminada.", severity: "success" });
      cargarCategorias();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Categorías</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Nueva Categoría
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Descripción</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {categorias.map((c) => (
              <TableRow key={c.id} hover>
                <TableCell>{c.id}</TableCell>
                <TableCell>{c.nombre}</TableCell>
                <TableCell>{c.descripcion || "-"}</TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={() => handleOpen(c)}>
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(c.id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Editar Categoría" : "Nueva Categoría"}</DialogTitle>
        <DialogContent>
          <TextField label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} fullWidth required sx={{ mt: 1, mb: 2 }} />
          <TextField label="Descripción" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} fullWidth multiline rows={3} />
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

export default CategoriasPage;
