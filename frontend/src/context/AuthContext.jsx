import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      const stored = localStorage.getItem("usuario");
      if (stored) {
        setUsuario(JSON.parse(stored));
      }
    }
    setLoading(false);
  }, []);

  const login = async (correo, password) => {
    const res = await api.post("/auth/login", { correo, password });
    const { token: newToken, usuario: userData } = res.data;
    localStorage.setItem("token", newToken);
    localStorage.setItem("usuario", JSON.stringify(userData));
    setToken(newToken);
    setUsuario(userData);
    return userData;
  };

  const register = async (nombre, correo, password) => {
    const res = await api.post("/auth/register", { nombre, correo, password });
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setToken(null);
    setUsuario(null);
  };

  const isAuthenticated = !!token;
  const isAdmin = usuario?.rol === "ADMIN";
  const isCajero = usuario?.rol === "CAJERO";

  return (
    <AuthContext.Provider
      value={{
        usuario,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated,
        isAdmin,
        isCajero,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
