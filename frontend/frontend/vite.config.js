import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// The existing backend does not enable CORS, so during development the Vite
// dev server (and `vite preview`) forwards every /api request to the backend.
// The browser only ever talks to the Vite origin, so no CORS error can occur.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const backend = env.VITE_BACKEND_URL || "http://localhost:5000";

  const proxy = {
    "/api": { target: backend, changeOrigin: true },
  };

  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
  };
});
