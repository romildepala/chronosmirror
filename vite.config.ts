import { defineConfig } from "vite";

export default defineConfig({
  // "./" lets the site work both at its temporary GitHub address and at chronosmirror.com
  base: "./",
  build: { outDir: "dist", emptyOutDir: true },
});
