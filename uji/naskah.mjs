// Semua teks yang bisa dibacakan game, dalam bentuk persis seperti yang tampil di layar.
import { createServer } from "vite";
export let kode;
export async function naskah() {
  const s = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: "custom", logLevel: "error", optimizeDeps: { noDiscovery: true } });
  const { BIOTA } = await s.ssrLoadModule("/src/biota.ts"), { BANGKAI } = await s.ssrLoadModule("/src/bangkai.ts"), { MISI, DIALOG, SKILL } = await s.ssrLoadModule("/src/cerita.ts"), { ARMADA } = await s.ssrLoadModule("/src/armada.ts"), { ucapanEkspedisi } = await s.ssrLoadModule("/src/cerita-ekspedisi.ts"); kode = (await s.ssrLoadModule("/src/kode-suara.ts")).kodeSuara; await s.close();
  const semua = [...Object.values(DIALOG).flat(2), ...Object.values(MISI).flatMap((m) => m.selesai ?? []), ...SKILL.map((k) => `Kemampuan baru! ${k.nama}. ${k.ket}`), ...ucapanEkspedisi(), ...BIOTA.map((b) => b.petunjuk)];
  // Kalimat yang menyebut Kunang direkam sekali untuk tiap nama kapal, sama seperti fungsi sebut() di armada.ts.
  const isi = [...new Set([...[...BIOTA, ...BANGKAI].map((b) => `${b.nama}. ${b.fakta} ${b.cerita}`), ...semua.flatMap((t) => ARMADA.map((k) => t.replace(/\bKunang\b(?!-)/g, k.nama)))])];
  if (new Set(isi.map(kode)).size !== isi.length) throw new Error("kode rekaman bentrok"); return isi;
}
