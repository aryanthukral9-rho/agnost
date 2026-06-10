import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:8787",
        changeOrigin: true,
      },
    },
    // Don't let runtime/output files trigger a full page reload (which would
    // wipe the on-screen report). The backend writes results.json on every run.
    watch: {
      ignored: ["**/results.json", "**/*.log", "**/tmp*", "**/dist/**"],
    },
  },
});
