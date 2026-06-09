import { defineConfig } from "vite";
import { fileURLToPath, URL } from "node:url";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages serves this project at https://sweet-dreams-us.github.io/RusticRootsEventCenter/
// so production assets need the "/RusticRootsEventCenter/" base. Local dev stays at "/".
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/RusticRootsEventCenter/" : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    outDir: "dist",
    chunkSizeWarningLimit: 1600,
  },
}));
