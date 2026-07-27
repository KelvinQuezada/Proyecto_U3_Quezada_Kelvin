import { useState, useEffect } from "react";
import { Box, Typography, Snackbar, Alert, Chip } from "@mui/material";
import { WifiOff } from "@mui/icons-material";
import ProductGrid from "../components/Pos/ProductGrid";
import Cart from "../components/Pos/Cart";
import PaymentDialog from "../components/Pos/PaymentDialog";
import api from "../services/api";
import {
  guardarVentaPendiente,
  sincronizarVentasPendientes,
} from "../services/offlineStorage";
import { useAuth } from "../context/AuthContext";

const PosPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const { usuario } = useAuth();

  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      const resultados = await sincronizarVentasPendientes(api);
      if (resultados.length > 0) {
        const exitosas = resultados.filter((r) => r.exito).length;
        if (exitosas > 0) {
          setSnackbar({
            open: true,
            message: `${exitosas} venta(s) sincronizada(s) correctamente.`,
            severity: "success",
          });
        }
      }
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const handleAddToCart = (producto) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === producto.id);
      if (existing) {
        if (existing.cantidad >= producto.stock) return prev;
        return prev.map((item) =>
          item.id === producto.id
            ? {
                ...item,
                cantidad: item.cantidad + 1,
                subtotal: (item.cantidad + 1) * item.precio_venta,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          id: producto.id,
          nombre: producto.nombre,
          precio_venta: Number(producto.precio_venta),
          stock: producto.stock,
          cantidad: 1,
          subtotal: Number(producto.precio_venta),
        },
      ];
    });
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateQuantity = (id, cantidad) => {
    if (cantidad <= 0) {
      handleRemoveItem(id);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              cantidad,
              subtotal: cantidad * item.precio_venta,
            }
          : item
      )
    );
  };

  const handleClearCart = () => setCartItems([]);

  const handleCheckout = (total) => {
    setPaymentOpen(true);
  };

  const handleConfirmPayment = async (paymentData) => {
    const venta = {
      usuario_id: usuario.id,
      total: paymentData.total,
      metodo_pago: paymentData.metodo_pago,
      items: cartItems.map((item) => ({
        producto_id: item.id,
        cantidad: item.cantidad,
        precio_unitario: item.precio_venta,
        subtotal: item.subtotal,
      })),
    };

    try {
      if (isOnline) {
        await api.post("/ventas", venta);
        setSnackbar({
          open: true,
          message: "Venta registrada correctamente.",
          severity: "success",
        });
      } else {
        await guardarVentaPendiente(venta);
        setSnackbar({
          open: true,
          message: "Venta guardada localmente. Se sincronizará cuando haya conexión.",
          severity: "warning",
        });
      }
      setCartItems([]);
      setPaymentOpen(false);
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.response?.data?.mensaje || "Error al registrar la venta.",
        severity: "error",
      });
    }
  };

  return (
    <Box>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <Typography variant="h4" fontWeight={700}>
          Punto de Venta
        </Typography>
        {!isOnline && (
          <Chip
            icon={<WifiOff />}
            label="Modo offline"
            color="warning"
            size="small"
          />
        )}
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", lg: "1fr 380px" },
          gap: 3,
        }}
      >
        <ProductGrid onAddToCart={handleAddToCart} />
        <Cart
          items={cartItems}
          onRemoveItem={handleRemoveItem}
          onUpdateQuantity={handleUpdateQuantity}
          onClearCart={handleClearCart}
          onCheckout={handleCheckout}
        />
      </Box>

      <PaymentDialog
        open={paymentOpen}
        total={cartItems.reduce((sum, item) => sum + item.subtotal, 0)}
        onConfirm={handleConfirmPayment}
        onClose={() => setPaymentOpen(false)}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default PosPage;
