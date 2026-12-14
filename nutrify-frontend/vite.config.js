import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Every request starting with /api is forwarded to your Express server.
// If you change "port" in the backend .env, change it here too.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:3000",
    },
  },
});
