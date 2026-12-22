import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative base ensures GitHub Pages, Netlify, and Vercel subpaths resolve assets cleanly
  base: "./"
});
