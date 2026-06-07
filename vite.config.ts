import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative assets keep the production build ready for a GitHub Pages subpath.
  base: "./",
});
