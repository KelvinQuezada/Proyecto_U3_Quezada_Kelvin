import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icons/icon-192x192.png", "icons/icon-512x512.png"],
      manifest: {
        name: "Farmacia POS - Sistema de Punto de Venta",
        short_name: "FarmaciaPOS",
        description: "Sistema de punto de venta para farmacia con funcionamiento offline",
        theme_color: "#1976d2",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          {
            src: "icons/icon-192x192.png",
            sizes: "192x192",
            type: "image/png"
          },
          {
            src: "icons/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable"
          }
        ]
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
        runtimeCaching: [
          {
            urlPattern: /^https?:\/\/localhost:3000\/productos/,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-productos",
              expiration: { maxEntries: 50, maxAgeSeconds: 300 }
            }
          },
          {
            urlPattern: /^https?:\/\/localhost:3000\/categorias/,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-categorias",
              expiration: { maxEntries: 20, maxAgeSeconds: 600 }
            }
          },
          {
            urlPattern: /^https?:\/\/localhost:3000\/clientes/,
            handler: "NetworkFirst",
            options: {
              cacheName: "api-clientes",
              expiration: { maxEntries: 100, maxAgeSeconds: 300 }
            }
          }
        ]
      }
    })
  ],
  server: {
    port: 5173,
    proxy: {
      "/auth": "http://localhost:3000",
      "/usuarios": "http://localhost:3000",
      "/productos": "http://localhost:3000",
      "/ventas": "http://localhost:3000",
      "/categorias": "http://localhost:3000",
      "/clientes": "http://localhost:3000"
    }
  }
});
