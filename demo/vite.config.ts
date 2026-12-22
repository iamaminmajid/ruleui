import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const src = (file: string) => fileURLToPath(new URL(`../src/${file}`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  build: { outDir: "../demo-dist", emptyOutDir: true },
  server: { port: Number(process.env.LUI_PORT ?? 5199), strictPort: true },
  // Same import paths a site uses, pointed at the source.
  resolve: {
    alias: [
      { find: /^light-ui$/, replacement: src("index.ts") },
      { find: /^light-ui\/styles\.css$/, replacement: src("styles.css") },
    ],
  },
});
