import { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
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

const ClientesPage = () => {
  const [clientes, setClientes] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [form, setForm] = useState({ nombre: "", cedula: "", telefono: "", correo: "", direccion: "" });

  useEffect(() => {
    cargarClientes();
    const recargar = () => { if (document.visibilityState === "visible") cargarClientes(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, []);

  const cargarClientes = async () => {
    try {
      const res = await api.get("/clientes");
      setClientes(res.data);
    } catch {}
  };

  const handleOpen = (cliente = null) => {
    if (cliente) {
      setEditingId(cliente.id);
      setForm({
        nombre: cliente.nombre,
        cedula: cliente.cedula || "",
        telefono: cliente.telefono || "",
        correo: cliente.correo || "",
        direccion: cliente.direccion || "",
      });
    } else {
      setEditingId(null);
      setForm({ nombre: "", cedula: "", telefono: "", correo: "", direccion: "" });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await api.put(`/clientes/${editingId}`, form);
        setSnackbar({ open: true, message: "Cliente actualizado.", severity: "success" });
      } else {
        await api.post("/clientes", form);
        setSnackbar({ open: true, message: "Cliente registrado.", severity: "success" });
      }
      setOpen(false);
      cargarClientes();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro?")) return;
    try {
      await api.delete(`/clientes/${id}`);
      setSnackbar({ open: true, message: "Cliente eliminado.", severity: "success" });
      cargarClientes();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Clientes</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Nuevo Cliente
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Cédula</TableCell>
              <TableCell>Teléfono</TableCell>
              <TableCell>Correo</TableCell>
              <TableCell>Dirección</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {clientes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">No hay clientes registrados.</TableCell>
              </TableRow>
            ) : (
              clientes.map((c) => (
                <TableRow key={c.id} hover>
                  <TableCell>{c.id}</TableCell>
                  <TableCell>{c.nombre}</TableCell>
                  <TableCell>{c.cedula || "-"}</TableCell>
                  <TableCell>{c.telefono || "-"}</TableCell>
                  <TableCell>{c.correo || "-"}</TableCell>
                  <TableCell>{c.direccion || "-"}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small" onClick={() => handleOpen(c)}>
                      <Edit fontSize="small" />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDelete(c.id)}>
                      <Delete fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Editar Cliente" : "Nuevo Cliente"}</DialogTitle>
        <DialogContent>
          <TextField label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} fullWidth required sx={{ mt: 1, mb: 2 }} />
          <TextField label="Cédula" value={form.cedula} onChange={(e) => setForm({ ...form, cedula: e.target.value })} fullWidth sx={{ mb: 2 }} />
          <TextField label="Teléfono" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} fullWidth sx={{ mb: 2 }} />
          <TextField label="Correo" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} fullWidth sx={{ mb: 2 }} />
          <TextField label="Dirección" value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} fullWidth />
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

export default ClientesPage;
