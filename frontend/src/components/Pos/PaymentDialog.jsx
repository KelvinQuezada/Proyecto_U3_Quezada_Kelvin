import { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  ToggleButtonGroup,
  ToggleButton,
  TextField,
  Divider,
  Alert,
  Snackbar,
} from "@mui/material";
import { Payments, CreditCard, QrCode } from "@mui/icons-material";

const PaymentDialog = ({ open, total, onConfirm, onClose }) => {
  const [metodoPago, setMetodoPago] = useState("efectivo");
  const [montoRecibido, setMontoRecibido] = useState("");
  const [error, setError] = useState("");

  const cambio = montoRecibido
    ? parseFloat(montoRecibido) - total
    : 0;

  const handleConfirm = () => {
    if (metodoPago === "efectivo" && (!montoRecibido || parseFloat(montoRecibido) < total)) {
      setError("El monto recibido debe ser mayor o igual al total.");
      return;
    }
    if (metodoPago === "efectivo" && cambio < 0) {
      setError("El monto recibido es insuficiente.");
      return;
    }
    onConfirm({
      metodo_pago: metodoPago,
      total,
      cambio: metodoPago === "efectivo" ? cambio : 0,
    });
    setMontoRecibido("");
    setMetodoPago("efectivo");
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Payments color="primary" />
          <Typography variant="h6" fontWeight={700}>
            Cobrar Venta
          </Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 3, textAlign: "center" }}>
          <Typography variant="h3" color="primary" fontWeight={700}>
            ${total.toFixed(2)}
          </Typography>
          <Typography variant="body2" color="textSecondary">
            Total a pagar
          </Typography>
        </Box>

        <Typography variant="subtitle2" gutterBottom>
          Método de pago:
        </Typography>
        <ToggleButtonGroup
          value={metodoPago}
          exclusive
          onChange={(_, val) => val && setMetodoPago(val)}
          fullWidth
          sx={{ mb: 3 }}
        >
          <ToggleButton value="efectivo">
            <Payments sx={{ mr: 1 }} />
            Efectivo
          </ToggleButton>
          <ToggleButton value="tarjeta">
            <CreditCard sx={{ mr: 1 }} />
            Tarjeta
          </ToggleButton>
          <ToggleButton value="transferencia">
            <QrCode sx={{ mr: 1 }} />
            Transferencia
          </ToggleButton>
        </ToggleButtonGroup>

        {metodoPago === "efectivo" && (
          <Box>
            <TextField
              label="Monto recibido"
              type="number"
              fullWidth
              value={montoRecibido}
              onChange={(e) => setMontoRecibido(e.target.value)}
              inputProps={{ min: 0, step: 0.01 }}
              sx={{ mb: 2 }}
            />
            {montoRecibido && (
              <Box sx={{ display: "flex", justifyContent: "space-between", p: 2, bgcolor: "grey.100", borderRadius: 2 }}>
                <Typography fontWeight={600}>Cambio:</Typography>
                <Typography
                  variant="h6"
                  fontWeight={700}
                  color={cambio >= 0 ? "success" : "error"}
                >
                  ${cambio >= 0 ? cambio.toFixed(2) : "0.00"}
                </Typography>
              </Box>
            )}

            <Box sx={{ mt: 2, display: "flex", gap: 1, flexWrap: "wrap" }}>
              {[total, 5, 10, 20, 50].map((monto) => (
                <Button
                  key={monto}
                  variant="outlined"
                  size="small"
                  onClick={() => setMontoRecibido(monto.toString())}
                >
                  ${monto.toFixed(2)}
                </Button>
              ))}
            </Box>
          </Box>
        )}

        {metodoPago !== "efectivo" && (
          <Alert severity="info">
            Confirme el pago por {metodoPago === "tarjeta" ? "tarjeta" : "transferencia"} para continuar.
          </Alert>
        )}

        {error && (
          <Snackbar open autoHideDuration={3000} onClose={() => setError("")}>
            <Alert severity="error" onClose={() => setError("")}>
              {error}
            </Alert>
          </Snackbar>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleConfirm}
          disabled={metodoPago === "efectivo" && (!montoRecibido || parseFloat(montoRecibido) < total)}
        >
          Confirmar Cobro
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default PaymentDialog;
