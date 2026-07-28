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
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import api from "../services/api";

const UsuariosPage = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [form, setForm] = useState({ nombre: "", correo: "", password: "", rol_id: 2 });

  useEffect(() => {
    cargarUsuarios();
    const recargar = () => { if (document.visibilityState === "visible") cargarUsuarios(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, []);

  const cargarUsuarios = async () => {
    try {
      const res = await api.get("/usuarios");
      setUsuarios(res.data);
    } catch {}
  };

  const handleOpen = (usuario = null) => {
    if (usuario) {
      setEditingId(usuario.id);
      setForm({ nombre: usuario.nombre, correo: usuario.correo, password: "", rol_id: usuario.rol_id });
    } else {
      setEditingId(null);
      setForm({ nombre: "", correo: "", password: "", rol_id: 2 });
    }
    setOpen(true);
  };

  const handleSave = async () => {
    try {
      if (editingId) {
        await api.put(`/usuarios/${editingId}`, { nombre: form.nombre, correo: form.correo, rol_id: form.rol_id });
        setSnackbar({ open: true, message: "Usuario actualizado.", severity: "success" });
      } else {
        await api.post("/usuarios", form);
        setSnackbar({ open: true, message: "Usuario creado.", severity: "success" });
      }
      setOpen(false);
      cargarUsuarios();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Está seguro?")) return;
    try {
      await api.delete(`/usuarios/${id}`);
      setSnackbar({ open: true, message: "Usuario eliminado.", severity: "success" });
      cargarUsuarios();
    } catch (err) {
      setSnackbar({ open: true, message: err.response?.data?.mensaje || "Error.", severity: "error" });
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>Usuarios</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}>
          Nuevo Usuario
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Nombre</TableCell>
              <TableCell>Correo</TableCell>
              <TableCell>Rol</TableCell>
              <TableCell align="center">Acciones</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {usuarios.map((u) => (
              <TableRow key={u.id} hover>
                <TableCell>{u.id}</TableCell>
                <TableCell>{u.nombre}</TableCell>
                <TableCell>{u.correo}</TableCell>
                <TableCell>{u.rol}</TableCell>
                <TableCell align="center">
                  <IconButton size="small" onClick={() => handleOpen(u)}>
                    <Edit fontSize="small" />
                  </IconButton>
                  <IconButton size="small" color="error" onClick={() => handleDelete(u.id)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingId ? "Editar Usuario" : "Nuevo Usuario"}</DialogTitle>
        <DialogContent>
          <TextField label="Nombre" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} fullWidth required sx={{ mt: 1, mb: 2 }} />
          <TextField label="Correo" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} fullWidth required sx={{ mb: 2 }} />
          {!editingId && (
            <TextField label="Contraseña" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} fullWidth required sx={{ mb: 2 }} />
          )}
          <TextField label="Rol" select value={form.rol_id} onChange={(e) => setForm({ ...form, rol_id: parseInt(e.target.value) })} fullWidth>
            <MenuItem value={1}>ADMIN</MenuItem>
            <MenuItem value={2}>CAJERO</MenuItem>
            <MenuItem value={3}>BODEGUERO</MenuItem>
          </TextField>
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

export default UsuariosPage;
