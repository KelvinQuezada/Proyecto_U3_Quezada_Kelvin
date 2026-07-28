import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Alert,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Visibility,
  VisibilityOff,
  Person,
  Lock,
  Security,
  PersonAdd,
  Login as LoginIcon,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [esRegistro, setEsRegistro] = useState(false);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (esRegistro) {
        await register(nombre, correo, password);
        setSuccess("Usuario registrado correctamente. Ahora puedes iniciar sesión.");
        setEsRegistro(false);
        setNombre("");
        setPassword("");
      } else {
        await login(correo, password);
        navigate("/");
      }
    } catch (err) {
      setError(
        err.response?.data?.mensaje || "Error al procesar la solicitud."
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleModo = () => {
    setEsRegistro(!esRegistro);
    setError("");
    setSuccess("");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(180deg, #0d233c 0%, #113f67 45%, #1b5185 100%)",
        p: 2,
      }}
    >
      <Paper
        elevation={10}
        sx={{
          width: "100%",
          maxWidth: 420,
          borderRadius: 4,
          p: 4,
          bgcolor: "rgba(255,255,255,0.95)",
          backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.18)",
        }}
      >
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Box
            component="img"
            src="/logodellogin.png"
            alt="Logo Farmasalud"
            sx={{ width: 110, height: "auto", mx: "auto", mb: 2 }}
          />
          <Typography variant="h4" fontWeight={800} color="#0d47a1" sx={{ letterSpacing: 2 }}>
            FARMASALUD
          </Typography>
          <Typography variant="body2" color="#115293" sx={{ mt: 0.5, mb: 2 }}>
            Tu salud, nuestra prioridad
          </Typography>
          <Typography variant="h6" fontWeight={700} color="#0d47a1" sx={{ letterSpacing: 0.5 }}>
            {esRegistro ? "Crear cuenta" : "Iniciar sesión"}
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {success && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        )}

        <form onSubmit={handleSubmit}>
          {esRegistro && (
            <TextField
              label="Nombre completo"
              type="text"
              fullWidth
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              sx={{ mb: 2 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
            />
          )}
          <TextField
            label="Correo electrónico"
            type="email"
            fullWidth
            required
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            sx={{ mb: 2 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person color="action" />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            label="Contraseña"
            type={showPassword ? "text" : "password"}
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowPassword(!showPassword)}
                    edge="end"
                    size="large"
                  >
                    {showPassword ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            startIcon={esRegistro ? <PersonAdd /> : <LoginIcon />}
            sx={{ py: 1.6, fontWeight: 700, textTransform: "none" }}
          >
            {loading ? "Procesando..." : esRegistro ? "Registrarse" : "Ingresar"}
          </Button>
        </form>

        <Box sx={{ mt: 2, textAlign: "center" }}>
          <Button
            variant="text"
            size="small"
            onClick={toggleModo}
            sx={{ textTransform: "none", color: "#115293" }}
          >
            {esRegistro
              ? "¿Ya tienes cuenta? Inicia sesión"
              : "¿No tienes cuenta? Regístrate"}
          </Button>
        </Box>

        {!esRegistro && (
          <Box
            sx={{
              mt: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 1,
              color: "text.secondary",
            }}
          >
            <Security fontSize="small" />
            <Typography variant="caption">Sistema seguro y confiable</Typography>
          </Box>
        )}
      </Paper>
    </Box>
  );
};

export default Login;
