import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const isDev = process.env.NODE_ENV === "development";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: isDev ? "http://127.0.0.1:8000" : "https://polygen-backend.onrender.com",
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: "dist",
  },
});
