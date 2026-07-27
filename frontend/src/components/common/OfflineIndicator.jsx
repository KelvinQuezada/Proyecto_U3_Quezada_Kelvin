import { useState, useEffect } from "react";
import { Chip } from "@mui/material";
import { WifiOff, Wifi } from "@mui/icons-material";

const OfflineIndicator = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  return (
    <Chip
      icon={isOnline ? <Wifi /> : <WifiOff />}
      label={isOnline ? "En línea" : "Sin conexión"}
      color={isOnline ? "success" : "warning"}
      size="small"
      variant="outlined"
      sx={{ mr: 2 }}
    />
  );
};

export default OfflineIndicator;
