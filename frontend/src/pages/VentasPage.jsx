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
  Chip,
  TextField,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Snackbar,
  Alert,
} from "@mui/material";
import { Add, Receipt, Visibility } from "@mui/icons-material";
import api from "../services/api";

const VentasPage = () => {
  const [ventas, setVentas] = useState([]);
  const [detalleOpen, setDetalleOpen] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "info" });

  useEffect(() => {
    cargarVentas();
    const recargar = () => { if (document.visibilityState === "visible") cargarVentas(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, []);

  const cargarVentas = async () => {
    try {
      const res = await api.get("/ventas");
      setVentas(res.data);
    } catch {}
  };

  const verDetalle = async (id) => {
    try {
      const res = await api.get(`/ventas/${id}`);
      setDetalle(res.data);
      setDetalleOpen(true);
    } catch {
      setSnackbar({ open: true, message: "Error al cargar detalle.", severity: "error" });
    }
  };

  const estadoColor = (estado) => {
    switch (estado) {
      case "completada": return "success";
      case "pendiente": return "warning";
      case "anulada": return "error";
      default: return "default";
    }
  };

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Historial de Ventas
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell># Venta</TableCell>
              <TableCell>Fecha</TableCell>
              <TableCell>Cliente</TableCell>
              <TableCell>Vendedor</TableCell>
              <TableCell>Pago</TableCell>
              <TableCell align="right">Total</TableCell>
              <TableCell>Estado</TableCell>
              <TableCell align="center">Detalle</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {ventas.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No hay ventas registradas.
                </TableCell>
              </TableRow>
            ) : (
              ventas.map((v) => (
                <TableRow key={v.id} hover>
                  <TableCell>{v.id}</TableCell>
                  <TableCell>{new Date(v.fecha).toLocaleString("es-EC")}</TableCell>
                  <TableCell>{v.cliente_nombre || "Público General"}</TableCell>
                  <TableCell>{v.usuario_nombre}</TableCell>
                  <TableCell>
                    <Chip label={v.metodo_pago} size="small" variant="outlined" />
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    ${Number(v.total).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Chip label={v.estado} size="small" color={estadoColor(v.estado)} />
                  </TableCell>
                  <TableCell align="center">
                    <Button size="small" startIcon={<Visibility />} onClick={() => verDetalle(v.id)}>
                      Ver
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={detalleOpen} onClose={() => setDetalleOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Receipt sx={{ mr: 1, verticalAlign: "middle" }} />
          Detalle de Venta #{detalle?.id}
        </DialogTitle>
        <DialogContent>
          {detalle && (
            <Box>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, mb: 2 }}>
                <Typography variant="body2"><strong>Fecha:</strong> {new Date(detalle.fecha).toLocaleString("es-EC")}</Typography>
                <Typography variant="body2"><strong>Cliente:</strong> {detalle.cliente_nombre || "Público General"}</Typography>
                <Typography variant="body2"><strong>Vendedor:</strong> {detalle.usuario_nombre}</Typography>
                <Typography variant="body2"><strong>Pago:</strong> {detalle.metodo_pago}</Typography>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Producto</TableCell>
                      <TableCell align="center">Cant.</TableCell>
                      <TableCell align="right">Precio</TableCell>
                      <TableCell align="right">Subtotal</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {detalle.detalles?.map((d) => (
                      <TableRow key={d.id}>
                        <TableCell>{d.producto_nombre}</TableCell>
                        <TableCell align="center">{d.cantidad}</TableCell>
                        <TableCell align="right">${Number(d.precio_unitario).toFixed(2)}</TableCell>
                        <TableCell align="right">${Number(d.subtotal).toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <Box sx={{ mt: 2, textAlign: "right" }}>
                <Typography variant="h6" fontWeight={700} color="primary">
                  Total: ${Number(detalle.total).toFixed(2)}
                </Typography>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetalleOpen(false)}>Cerrar</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.severity}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
};

export default VentasPage;
