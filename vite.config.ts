import type { IncomingMessage, ServerResponse } from "node:http";
import { defineConfig, loadEnv, type Plugin } from "vite";

/** Menjalankan server yang sama dengan di Vercel saat mode dev, di alamat /api/. */
const serverSelam = (): Plugin => ({
  name: "server-selam", apply: "serve",
  configureServer(v) {
    const env = loadEnv(v.config.mode, v.config.root, ""); let app: ((r: Request) => Promise<Response>) | undefined;
    v.watcher.on("change", (f) => { if (/[\\/](server|src)[\\/]/.test(f)) app = undefined; });
    v.middlewares.use(async (q: IncomingMessage, s: ServerResponse, lanjut: (e?: unknown) => void) => {
      if (!q.url?.startsWith("/api/")) return lanjut();
      try {
        app ??= ((await v.ssrLoadModule("/server/setelan.ts")) as typeof import("./server/setelan")).tangani(env);
        const isi: Buffer[] = []; for await (const x of q) isi.push(x as Buffer);
        const h = new Headers(); for (const [k, n] of Object.entries(q.headers)) if (typeof n === "string") h.set(k, n);
        const j = await app(new Request(`http://${q.headers.host}${q.url}`, { method: q.method, headers: h, body: isi.length ? Buffer.concat(isi) : undefined }));
        s.statusCode = j.status; j.headers.forEach((n, k) => { if (k !== "set-cookie") s.setHeader(k, n); }); const kue = j.headers.getSetCookie(); if (kue.length) s.setHeader("set-cookie", kue);
        s.end(Buffer.from(await j.arrayBuffer()));
      } catch (e) { lanjut(e); }
    });
  },
});
export default defineConfig({ base: "./", plugins: [serverSelam()], server: { port: 5178, strictPort: true }, build: { chunkSizeWarningLimit: 2000, rollupOptions: { input: ["index.html", "privasi.html"] } } });
