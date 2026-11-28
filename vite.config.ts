import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  // "./" lets the site work both at its temporary GitHub address and at chronosmirror.com
  base: "./",
  build: { outDir: "dist", emptyOutDir: true },
});
