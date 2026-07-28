import { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Alert,
} from "@mui/material";
import {
  TrendingUp,
  Receipt,
  Inventory,
  Warning,
  AttachMoney,
  ShoppingCart,
} from "@mui/icons-material";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ height: "100%" }}>
    <CardContent>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <Box>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            {title}
          </Typography>
          <Typography variant="h4" fontWeight={700} color={color}>
            {value}
          </Typography>
        </Box>
        <Box
          sx={{
            p: 1.5,
            borderRadius: 2,
            bgcolor: `${color}.light`,
            color: `${color}.dark`,
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [resumen, setResumen] = useState(null);
  const [stockBajo, setStockBajo] = useState([]);
  const [error, setError] = useState("");
  const { usuario } = useAuth();

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const [resumenRes, stockRes] = await Promise.all([
          api.get("/ventas/resumen/hoy"),
          api.get("/productos/bajo-stock"),
        ]);
        setResumen(resumenRes.data);
        setStockBajo(stockRes.data);
      } catch (err) {
        setError("Error al cargar datos del dashboard.");
      }
    };
    cargarDatos();
    const recargar = () => { if (document.visibilityState === "visible") cargarDatos(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, []);

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight={700}>
        Bienvenido, {usuario?.nombre}
      </Typography>
      <Typography variant="body1" color="textSecondary" sx={{ mb: 3 }}>
        Panel de control - Resumen del día
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Ventas Hoy"
            value={resumen?.total_ventas || 0}
            icon={<Receipt />}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Ingresos Hoy"
            value={`$${Number(resumen?.total_ingresos || 0).toFixed(2)}`}
            icon={<AttachMoney />}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Promedio Venta"
            value={`$${Number(resumen?.promedio_venta || 0).toFixed(2)}`}
            icon={<TrendingUp />}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Stock Bajo"
            value={stockBajo.length}
            icon={<Warning />}
            color="error"
          />
        </Grid>
      </Grid>

      {stockBajo.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom fontWeight={700} color="error">
              <Warning sx={{ mr: 1, verticalAlign: "middle" }} />
              Productos con Stock Bajo
            </Typography>
            <Box sx={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: "left", padding: "8px", borderBottom: "2px solid #eee" }}>Producto</th>
                    <th style={{ textAlign: "center", padding: "8px", borderBottom: "2px solid #eee" }}>Stock Actual</th>
                    <th style={{ textAlign: "center", padding: "8px", borderBottom: "2px solid #eee" }}>Stock Mínimo</th>
                  </tr>
                </thead>
                <tbody>
                  {stockBajo.map((p) => (
                    <tr key={p.id}>
                      <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>{p.nombre}</td>
                      <td style={{ padding: "8px", borderBottom: "1px solid #eee", textAlign: "center", color: "#d32f2f", fontWeight: 700 }}>
                        {p.stock}
                      </td>
                      <td style={{ padding: "8px", borderBottom: "1px solid #eee", textAlign: "center" }}>
                        {p.stock_minimo}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default Dashboard;
