import { useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  AppBar,
  Toolbar,
  Typography,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  IconButton,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  Badge,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Menu as MenuIcon,
  Dashboard,
  PointOfSale,
  Inventory,
  People,
  Receipt,
  Category,
  Person,
  Logout,
  Warning,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import OfflineIndicator from "../common/OfflineIndicator";

const DRAWER_WIDTH = 260;

const menuItems = [
  { text: "Dashboard", icon: <Dashboard />, path: "/", roles: ["ADMIN"] },
  { text: "Punto de Venta", icon: <PointOfSale />, path: "/pos", roles: ["ADMIN", "CAJERO"] },
  { text: "Productos", icon: <Inventory />, path: "/productos", roles: ["ADMIN", "BODEGUERO"] },
  { text: "Categorías", icon: <Category />, path: "/categorias", roles: ["ADMIN", "BODEGUERO"] },
  { text: "Clientes", icon: <People />, path: "/clientes", roles: ["ADMIN", "CAJERO"] },
  { text: "Ventas", icon: <Receipt />, path: "/ventas", roles: ["ADMIN", "CAJERO"] },
  { text: "Usuarios", icon: <Person />, path: "/usuarios", roles: ["ADMIN"] },
  { text: "Stock Bajo", icon: <Warning />, path: "/stock-bajo", roles: ["ADMIN", "BODEGUERO"] },
];

const Layout = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const { usuario, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const filteredItems = menuItems.filter((item) =>
    item.roles.includes(usuario?.rol)
  );

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const drawer = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column" }}>
      <Box
        sx={{
          p: 2,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          bgcolor: "primary.main",
          color: "white",
        }}
      >
        <Box
          component="img"
          src="/logodellogin.png"
          alt="Logo Farmasalud"
          sx={{ width: 40, height: 40, borderRadius: 1, bgcolor: "white", p: 0.5 }}
        />
        <Box>
          <Typography variant="subtitle1" fontWeight={700}>
            Farmacia POS
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.8 }}>
            {usuario?.rol}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <List sx={{ flex: 1, px: 1 }}>
        {filteredItems.map((item) => (
          <ListItemButton
            key={item.path}
            selected={location.pathname === item.path}
            onClick={() => {
              navigate(item.path);
              if (isMobile) setMobileOpen(false);
            }}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              "&.Mui-selected": {
                bgcolor: "primary.main",
                color: "white",
                "&:hover": { bgcolor: "primary.dark" },
                "& .MuiListItemIcon-root": { color: "white" },
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
            <ListItemText primary={item.text} />
          </ListItemButton>
        ))}
      </List>
      <Divider />
      <List sx={{ px: 1 }}>
        <ListItemButton onClick={handleLogout} sx={{ borderRadius: 2 }}>
          <ListItemIcon sx={{ minWidth: 40, color: "error.main" }}>
            <Logout />
          </ListItemIcon>
          <ListItemText primary="Cerrar Sesión" sx={{ color: "error.main" }} />
        </ListItemButton>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { md: `${DRAWER_WIDTH}px` },
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            edge="start"
            onClick={handleDrawerToggle}
            sx={{ mr: 2, display: { md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap sx={{ flexGrow: 1 }}>
            {filteredItems.find((i) => i.path === location.pathname)?.text ||
              "Farmacia POS"}
          </Typography>
          <OfflineIndicator />
          <IconButton
            color="inherit"
            onClick={(e) => setAnchorEl(e.currentTarget)}
          >
            <Avatar
              sx={{ width: 36, height: 36, bgcolor: "secondary.main" }}
            >
              {usuario?.nombre?.charAt(0)}
            </Avatar>
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem disabled>
              <Typography variant="body2" color="textSecondary">
                {usuario?.nombre} ({usuario?.rol})
              </Typography>
            </MenuItem>
            <Divider />
            <MenuItem
              onClick={() => {
                setAnchorEl(null);
                handleLogout();
              }}
            >
              <ListItemIcon>
                <Logout fontSize="small" />
              </ListItemIcon>
              Cerrar Sesión
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        sx={{ width: { md: DRAWER_WIDTH }, flexShrink: 0 }}
      >
        {isMobile ? (
          <Drawer
            variant="temporary"
            open={mobileOpen}
            onClose={handleDrawerToggle}
            ModalProps={{ keepMounted: true }}
            sx={{
              "& .MuiDrawer-paper": {
                width: DRAWER_WIDTH,
              },
            }}
          >
            {drawer}
          </Drawer>
        ) : (
          <Drawer
            variant="permanent"
            sx={{
              "& .MuiDrawer-paper": {
                width: DRAWER_WIDTH,
                boxSizing: "border-box",
              },
            }}
            open
          >
            {drawer}
          </Drawer>
        )}
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${DRAWER_WIDTH}px)` },
          mt: "64px",
          minHeight: "calc(100vh - 64px)",
          bgcolor: "background.default",
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
};

export default Layout;
