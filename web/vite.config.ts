import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const port = Number(process.env.LAB_API_PORT ?? 8080);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("LAB_API_PORT must be a port number. Use 8080 for Java or 8000 for Python.");
}

export default defineConfig({
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    strictPort: true,
    fs: { allow: [import.meta.dirname, resolve(import.meta.dirname, "../labs")] },
    proxy: { "/api": `http://127.0.0.1:${port}` },
  },
});
