// Membungkus server jadi satu file JavaScript, api/index.js, untuk Vercel. File itu hasil jadi: jangan diedit, ubah server/ lalu jalankan npm run build.
import { defineConfig } from "vite";
export default defineConfig({
  publicDir: false, ssr: { noExternal: true, target: "node" },
  build: { ssr: "server/vercel.ts", outDir: "api", emptyOutDir: true, target: "node22", minify: false, rollupOptions: { output: { entryFileNames: "index.js", format: "es" } } },
});
