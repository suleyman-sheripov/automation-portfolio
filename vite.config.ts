import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  base: "./",
  build: {
    outDir: "docs",
    target: "es2022",
    rollupOptions: {
      output: {
        manualChunks: { three: ["three"] },
        entryFileNames: "assets/[name]-[hash].min.js",
      },
    },
  },
});
