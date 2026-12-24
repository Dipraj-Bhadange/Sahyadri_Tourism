import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // Relative base ensures GitHub Pages, Netlify, and Vercel subpaths resolve assets cleanly
  base: "./",
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      output: {
        manualChunks: {
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-icons": ["lucide-react"],
          "vendor-maps": ["@vis.gl/react-google-maps"],
          "vendor-globe": ["globe.gl", "three", "topojson-client"]
        }
      }
    }
  }
});
