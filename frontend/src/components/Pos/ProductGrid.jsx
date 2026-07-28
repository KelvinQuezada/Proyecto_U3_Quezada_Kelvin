import { useState, useEffect, useCallback } from "react";
import {
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  TextField,
  InputAdornment,
  Chip,
  Box,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from "@mui/material";
import {
  Search,
  Add,
  Warning,
} from "@mui/icons-material";
import api from "../../services/api";
import { obtenerProductosCache, cachearProductos, obtenerCategoriasCache, cachearCategorias } from "../../services/offlineStorage";

const ProductGrid = ({ onAddToCart }) => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState("");
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const cargarDatos = useCallback(async () => {
    if (isOnline) {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get("/productos"),
          api.get("/categorias"),
        ]);
        setProductos(prodRes.data);
        setCategorias(catRes.data);
        await cachearProductos(prodRes.data);
        await cachearCategorias(catRes.data);
      } catch {
        const prodCache = await obtenerProductosCache();
        const catCache = await obtenerCategoriasCache();
        setProductos(prodCache);
        setCategorias(catCache);
      }
    } else {
      const prodCache = await obtenerProductosCache();
      const catCache = await obtenerCategoriasCache();
      setProductos(prodCache);
      setCategorias(catCache);
    }
  }, [isOnline]);

  useEffect(() => {
    cargarDatos();
    const recargar = () => { if (document.visibilityState === "visible") cargarDatos(); };
    document.addEventListener("visibilitychange", recargar);
    window.addEventListener("focus", recargar);
    return () => { document.removeEventListener("visibilitychange", recargar); window.removeEventListener("focus", recargar); };
  }, [cargarDatos]);

  const productosFiltrados = productos.filter((p) => {
    const coincideBusqueda =
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.codigo_barras?.toLowerCase().includes(busqueda.toLowerCase());
    const coincideCategoria = filtroCategoria
      ? p.categoria_id === filtroCategoria
      : true;
    return coincideBusqueda && coincideCategoria;
  });

  return (
    <Box>
      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <TextField
          placeholder="Buscar por nombre o código de barras..."
          variant="outlined"
          size="small"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          sx={{ flexGrow: 1, minWidth: 250 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
          }}
        />
        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Categoría</InputLabel>
          <Select
            value={filtroCategoria}
            label="Categoría"
            onChange={(e) => setFiltroCategoria(e.target.value)}
          >
            <MenuItem value="">Todas</MenuItem>
            {categorias.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.nombre}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Grid container spacing={2}>
        {productosFiltrados.map((producto) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={producto.id}>
            <Card
              sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                cursor: "pointer",
                transition: "transform 0.2s, box-shadow 0.2s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: 4,
                },
              }}
              onClick={() => {
                if (producto.stock > 0) {
                  onAddToCart(producto);
                }
              }}
            >
              <CardMedia
                component="div"
                sx={{
                  height: 120,
                  bgcolor: "primary.light",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                }}
              >
                <Typography variant="h3" color="white">
                  {producto.nombre.charAt(0)}
                </Typography>
                {producto.stock <= (producto.stock_minimo || 5) && (
                  <Chip
                    icon={<Warning />}
                    label="Stock bajo"
                    color="warning"
                    size="small"
                    sx={{ position: "absolute", top: 8, right: 8 }}
                  />
                )}
              </CardMedia>
              <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column" }}>
                <Typography variant="subtitle2" noWrap>
                  {producto.nombre}
                </Typography>
                <Typography variant="caption" color="textSecondary" noWrap>
                  {producto.categoria_nombre || "Sin categoría"}
                </Typography>
                <Box sx={{ mt: "auto", pt: 1, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <Typography variant="h6" color="primary" fontWeight={700}>
                    ${Number(producto.precio_venta).toFixed(2)}
                  </Typography>
                  <Typography
                    variant="caption"
                    color={producto.stock > 0 ? "textSecondary" : "error"}
                  >
                    Stock: {producto.stock}
                  </Typography>
                </Box>
                <IconButton
                  color="primary"
                  size="small"
                  disabled={producto.stock === 0}
                  sx={{ mt: 1 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (producto.stock > 0) onAddToCart(producto);
                  }}
                >
                  <Add />
                </IconButton>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ProductGrid;
