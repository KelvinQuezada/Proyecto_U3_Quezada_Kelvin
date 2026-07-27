import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Divider,
  Button,
  Paper,
  TextField,
  InputAdornment,
} from "@mui/material";
import { Delete, Add, Remove, ShoppingCart } from "@mui/icons-material";

const Cart = ({
  items,
  onRemoveItem,
  onUpdateQuantity,
  onClearCart,
  onCheckout,
}) => {
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);

  return (
    <Paper
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        p: 2,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
        <ShoppingCart color="primary" />
        <Typography variant="h6" fontWeight={700}>
          Carrito
        </Typography>
        <Typography variant="caption" color="textSecondary">
          ({items.length} artículos)
        </Typography>
      </Box>

      <Divider sx={{ mb: 1 }} />

      <List sx={{ flex: 1, overflow: "auto", maxHeight: 400 }}>
        {items.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              minHeight: 150,
            }}
          >
            <Typography color="textSecondary">
              Agregue productos al carrito
            </Typography>
          </Box>
        ) : (
          items.map((item) => (
            <ListItem
              key={item.id}
              sx={{ px: 0 }}
              secondaryAction={
                <IconButton
                  edge="end"
                  size="small"
                  color="error"
                  onClick={() => onRemoveItem(item.id)}
                >
                  <Delete />
                </IconButton>
              }
            >
              <ListItemText
                primary={
                  <Typography variant="body2" fontWeight={500} noWrap>
                    {item.nombre}
                  </Typography>
                }
                secondary={
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.5 }}>
                    <IconButton
                      size="small"
                      onClick={() =>
                        onUpdateQuantity(item.id, item.cantidad - 1)
                      }
                      disabled={item.cantidad <= 1}
                    >
                      <Remove fontSize="small" />
                    </IconButton>
                    <TextField
                      size="small"
                      value={item.cantidad}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        if (val > 0) onUpdateQuantity(item.id, val);
                      }}
                      sx={{ width: 60 }}
                      inputProps={{
                        style: { textAlign: "center" },
                        min: 1,
                      }}
                    />
                    <IconButton
                      size="small"
                      onClick={() =>
                        onUpdateQuantity(item.id, item.cantidad + 1)
                      }
                      disabled={item.cantidad >= item.stock}
                    >
                      <Add fontSize="small" />
                    </IconButton>
                    <Typography variant="body2" color="primary" fontWeight={600}>
                      ${item.subtotal.toFixed(2)}
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
          ))
        )}
      </List>

      <Divider sx={{ my: 1 }} />

      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
        <Typography variant="subtitle1" fontWeight={700}>
          Total:
        </Typography>
        <Typography variant="h5" color="primary" fontWeight={700}>
          ${total.toFixed(2)}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          variant="outlined"
          color="error"
          onClick={onClearCart}
          disabled={items.length === 0}
          sx={{ flex: 1 }}
        >
          Limpiar
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={() => onCheckout(total)}
          disabled={items.length === 0}
          sx={{ flex: 2 }}
        >
          Cobrar
        </Button>
      </Box>
    </Paper>
  );
};

export default Cart;
