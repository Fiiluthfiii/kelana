// Alat uji (hanya di mode dev): pilot otomatis yang memakai tombol sungguhan.
// Jalankan di konsol: const p = await import("/uji/pilot.js"); await p.main(); await p.lengkapi()
const S = () => window.__selam, tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const tekan = (c, v) => dispatchEvent(new KeyboardEvent(v ? "keydown" : "keyup", { code: c }));
export const siap = async () => { document.querySelector(".baru").click(); await tidur(60); await tutup(); window.G = S().game; };
export async function tutup() {
  for (let i = 0; i < 260; i++) {
    const g = S().game; if (!g.ui.terbuka && !g.sibuk) return;
    const urut = ["fito", "zoo", "cumi", "paus", "isopoda"].map((x) => document.querySelector(`.pilih [data-id=${x}]`)).find(Boolean);
    (urut ?? [...document.querySelectorAll(".tirai .tombol:not(.kedua), .radio")].at(-1))?.click(); await tidur(15);
    if (g.mode === "akhir") { for (let j = 0; j < 30; j++) g.perbarui(1 / 30); await tidur(110); }
  }
}
export const maju = (s) => { for (let i = 0; i < s * 30; i++) S().game.perbarui(1 / 30); S().bingkai(1 / 30); };
/** Selama tes, simpanan anak di browser ini dan progres di akun tidak boleh tersentuh. */
export function amankan() {
  const p = Storage.prototype, tulis = p.setItem, hapus = p.removeItem, f = window.fetch; p.setItem = function (k, v) { if (!k.startsWith("selam-")) tulis.call(this, k, v); }; p.removeItem = function (k) { if (!k.startsWith("selam-")) hapus.call(this, k); };
  window.fetch = (u, o) => (o?.method && o.method !== "GET" ? Promise.reject(new TypeError("tes")) : f(u, o));
}
/** Datangi dan pindai semua bangkai dengan Antar aku. */
export async function sejarah(batas = 260) {
  const g = S().game, log = [], lama = []; let sumbat = 0, isiUlang = 0;
  for (;;) {
    const s = g.bangkai.filter((b) => !g.progres.bangkai.includes(b.karam) && !log.some((l) => l.includes(`MACET ${b.karam} `))).sort((a, b) => a.p.distanceTo(g.pos) - b.p.distanceTo(g.pos))[0]; if (!s) break; g.buruKaram = s.karam; let t = 0, dekat = 1e9;
    while (!g.progres.bangkai.includes(s.karam) && t < batas) {
      if (g.ui.terbuka || g.sibuk) { await tutup(); g.buruKaram = s.karam; continue; } if (g.oksigen < 25) { g.oksigen = 100; isiUlang++; }
      if (g.dipindai?.jenis === "bangkai" && g.dipindai.karam === s.karam) tekan("KeyE", true); else if (!g.antar) { tekan("KeyG", true); tekan("KeyG", false); }
      for (let i = 0; i < 6; i++) g.perbarui(1 / 30); t += 0.2; tekan("KeyE", false); dekat = Math.min(dekat, g.pos.distanceTo(s.p)); if (g.karam.didalam(g.pos)) sumbat++; if (Math.round(t * 5) % 40 === 0) await tidur(0);
    }
    if (g.progres.bangkai.includes(s.karam)) { lama.push([s.karam, Math.round(t), document.querySelector(".jarum").textContent]); } else log.push(`MACET ${s.karam} ${JSON.stringify([g.pos, s.p, dekat, g.dipindai?.jenis])}`);
  }
  log.push(`bangkai ${g.progres.bangkai.length}, bingkai di dalam badan ${sumbat}, oksigen diisi tes ${isiUlang}x`, JSON.stringify(lama)); return log;
}
/** Terbangkan kamera uji ke dekat biota. */
export function ke(h, d = 11, s = 0.6, geser = 1.2) {
  const g = S().game, p = h.pos ?? h, a = (h.t ? h.t.rotation.y : 0) + geser; g.oksigen = 100; g.vel.set(0, 0, 0);
  g.pos.set(p.x - Math.sin(a) * d, p.y, p.z - Math.cos(a) * d); g.yaw = a; g.kam.position.set(g.pos.x - Math.sin(a) * 13, g.pos.y + 5, g.pos.z - Math.cos(a) * 13); maju(s);
}
/** Main seperti anak yang cuma menekan Antar dan Pindai, dari tahap sekarang sampai tamat. */
export async function main(batas = 200, sampai = "tamat") {
  if (S().game.mode === "judul") await siap(); const g = S().game, log = []; let tahap = g.progres.tahap, t0 = 0, t = 0, o2 = 100, tarik = 0;
  while (g.progres.tahap !== sampai) {
    if (g.ui.terbuka || g.sibuk) { await tutup(); continue; }
    if (g.progres.tahap !== tahap) { log.push(`${tahap}: ${(t - t0).toFixed(0)} dtk, O2 min ${o2.toFixed(0)}, jurnal ${g.progres.ditemukan.length}`); tahap = g.progres.tahap; t0 = t; o2 = 100; }
    if (t - t0 > batas) { log.push(`MACET di ${tahap} ${JSON.stringify([g.pos, g.tujuan()?.p, g.tujuan()?.nama, g.dipindai?.jenis, g.progres.langkah])}`); break; }
    const s = g.dipindai, perlu = s && s.jenis !== "bangkai" && (!g.progres.ditemukan.includes(s.jenis) || s.hewan?.peran === "hilang" || { polaLentera: "lentera", polaKapak: "kapak", polaVampir: "vampir" }[tahap] === s.jenis); if (perlu && (tahap !== "antarBadut" || s.jenis === "anemon")) tekan("KeyE", true); else if (!g.antar) { tekan("KeyG", true); tekan("KeyG", false); }
    for (let i = 0; i < 6; i++) g.perbarui(1 / 30); t += 0.2; tekan("KeyE", false); o2 = Math.min(o2, g.oksigen); if (g.oksigen <= 0) tarik++;
  }
  log.push(`selesai di ${g.progres.tahap}, total ${(t / 60).toFixed(1)} menit, jurnal ${g.progres.ditemukan.length}, ditarik ${tarik}`); return log;
}
/** Cari semua halaman yang tersisa. */
export async function lengkapi(menit = 40) {
  const g = S().game, log = []; let t = 0, id = "", t0 = 0; const lama = [];
  while (g.progres.ditemukan.length < 108 && t < menit * 60) {
    if (g.ui.terbuka || g.sibuk) { await tutup(); continue; }
    if (g.incar !== id) { if (id) lama.push([id, Math.round(t - t0)]); id = g.incar; t0 = t; }
    if (t - t0 > 150) { log.push(`MACET ${id} ${JSON.stringify([g.pos, g.tujuan()?.p, g.dipindai?.jenis])}`); break; }
    const s = g.dipindai; if (s && s.jenis !== "bangkai" && !g.progres.ditemukan.includes(s.jenis)) tekan("KeyE", true); else if (!g.antar) { tekan("KeyG", true); tekan("KeyG", false); }
    for (let i = 0; i < 6; i++) g.perbarui(1 / 30); t += 0.2; tekan("KeyE", false);
  }
  log.push(`jurnal ${g.progres.ditemukan.length} dalam ${(t / 60).toFixed(1)} menit`, JSON.stringify(lama.sort((a, b) => b[1] - a[1]).slice(0, 12))); return log;
}
