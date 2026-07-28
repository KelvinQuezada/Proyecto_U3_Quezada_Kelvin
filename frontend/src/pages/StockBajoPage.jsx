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
  Card,
  CardContent,
} from "@mui/material";
import { Warning } from "@mui/icons-material";
import api from "../services/api";

const StockBajoPage = () => {
  const [productos, setProductos] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await api.get("/productos/bajo-stock");
        setProductos(res.data);
      } catch {}
    };
    cargar();
    const recargar = () => { if (document.visibilityState === "visible") cargar(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, []);

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        <Warning sx={{ mr: 1, verticalAlign: "middle", color: "warning.main" }} />
        Productos con Stock Bajo
      </Typography>
      <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
        Productos que necesitan reabastecimiento
      </Typography>

      {productos.length === 0 ? (
        <Card>
          <CardContent>
            <Typography align="center" color="success" fontWeight={600}>
              Todos los productos tienen stock suficiente.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Producto</TableCell>
                <TableCell>Categoría</TableCell>
                <TableCell>Código</TableCell>
                <TableCell align="center">Stock Actual</TableCell>
                <TableCell align="center">Stock Mínimo</TableCell>
                <TableCell align="center">Diferencia</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productos.map((p) => (
                <TableRow key={p.id} hover>
                  <TableCell>{p.nombre}</TableCell>
                  <TableCell>{p.categoria_nombre || "-"}</TableCell>
                  <TableCell>{p.codigo_barras || "-"}</TableCell>
                  <TableCell align="center">
                    <Chip label={p.stock} color="error" size="small" />
                  </TableCell>
                  <TableCell align="center">{p.stock_minimo}</TableCell>
                  <TableCell align="center">
                    <Typography color="error" fontWeight={700}>
                      {p.stock - p.stock_minimo}
                    </Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default StockBajoPage;
