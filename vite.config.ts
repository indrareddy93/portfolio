import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // Two real pages, so /designs/ works on any static host without rewrites.
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        designs: resolve(__dirname, "designs/index.html"),
      },
    },
  },
  server: {
    port: 3000,
  },
});
