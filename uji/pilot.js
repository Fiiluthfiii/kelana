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
/** Main satu ekspedisi seperti anak yang menekan Pindai, Antar, dan menjawab teka-teki. Mengembalikan lama tiap bagian. */
export async function ekspedisi(id, { dari = 0, sampai = 5, batas = 260, saat } = {}) {
  const g = S().game, k = g.eks, log = []; if (g.progres.tahap === "cariBadut" || g.progres.tahap === "antarBadut") g.progres.tahap = "plastik"; if (id === "radio") { window.radioCukup = true; void k.jawabRadio(); } else { if (id === "harta") for (const x of ["detektif", "penolong", "arkeolog", "malam"]) g.progres.ekspedisi[x] ??= 5; g.progres.ekspedisi[id] = dari; void k.mulai(id); } let t = 0, t0 = 0, bag = dari; const L = k.kini;
  while (k.kini === L || g.ui.terbuka) {
    if (k.kini === L && k.bagian !== bag) { log.push(`bagian ${bag + 1}: ${(t - t0).toFixed(0)} dtk`); bag = k.bagian; t0 = t; if (bag >= sampai) return log; }
    if (t - t0 > batas) { log.push(`MACET bagian ${bag + 1}: ${L.tugas} ${JSON.stringify([g.pos, L.tuju?.p, L.spot.map((s) => s.p), g.dipindai?.nama])}`); return log; }
    if (g.ui.terbuka) { await jawab(); await tidur(12); continue; } if (g.sibuk) { await tidur(12); continue; }
    if (saat?.(g, L, t) === false) return log;
    const s = g.dipindai, a = L.aksi, cocok = s && (s.jenis === "eks" || s.jenis === L.cari || (s.karam && L.tuju && s.p.distanceTo(L.tuju.p) < 30)); let arah = null;
    if (a) { if (a.siap) { tekan("KeyE", true); tekan("KeyE", false); } } else if (cocok) tekan("KeyE", true);
    // Tanpa panah: menuju petunjuk terdekat, seperti anak yang mengikuti bunyi pelacak.
    if (!cocok && !L.tuju) arah = (L.spot.length ? L.spot : []).map((x) => x.p).sort((x, y) => x.distanceTo(g.pos) - y.distanceTo(g.pos))[0] ?? (L.cari ? g.keBiota(L.cari).p : null) ?? L.gema[0]?.p; if (arah) { const d = arah.clone().sub(g.pos), l = d.length(); if (l > 7) g.vel.copy(d.multiplyScalar(Math.min(15, l) / l)); }
    else if (L.tuju && !g.antar && !g.bioskop) { tekan("KeyG", true); tekan("KeyG", false); }
    for (let i = 0; i < 6; i++) g.perbarui(1 / 30); t += 0.2; tekan("KeyE", false); if (Math.round(t * 5) % 25 === 0) { S().bingkai(1 / 60); await tidur(0); }
    await null; await new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  }
  log.push(`selesai, bagian terakhir ${(t - t0).toFixed(0)} dtk, total ${(t / 60).toFixed(1)} menit, ekspedisi ${JSON.stringify(g.progres.ekspedisi)}, jurnal ${g.progres.ditemukan.length}, bangkai ${g.progres.bangkai.length}`); return log;
}
/** Jawab jendela yang sedang terbuka dengan benar. */
export async function jawab() {
  const e = [...document.querySelectorAll("#ui .tirai, #ui .radio")].at(-1); if (!e) return; const c = e.querySelector(".coret"), m = e.querySelector(".mangkuk"), b = e.querySelector(".bisikan");
  if (c) { const t = c.querySelector(".baris .tombol"); if (t) return t.click(); const teks = c.querySelector(".info").textContent, J = { "bertulang.": "ularlaut", "tetap sama": "bintangbiru", "dua tentakel": "cumikarang", "sebelum koin": "belitung", bermeriam: "geldermalsen", "ratusan tahun": "teksing", "tidak merayap": "hiuputih", "badannya lunak": "cumiraksasa", "tidak dicat": "penyu" }; const id = Object.entries(J).find(([k]) => teks.includes(k))?.[1]; return c.querySelector(`[data-id="${id}"]`).click(); }
  if (m) { const x = m.querySelector("button:not(.pas)"); return x ? x.click() : e.querySelector(".baris .tombol").click(); }
  if (b) { const s = e.querySelector(".baris .tombol:not(.lagi)"); if (s) return s.click(); if (e.classList.contains("dengar")) return tidur(60); const n = e.querySelectorAll(".langkah .isi").length; for (const i of (b.classList.contains("lampu") ? [[0, 1], [1, 2, 0], [2, 0, 1, 1]] : [[2, 0], [0, 1, 2], [2, 1, 0, 2]])[n]) b.querySelector(`[data-i="${i}"]`).click(); return tidur(60); }
  const l = e.querySelector(".kabel"), z = e.querySelector(".simbol"); if (l && !l.querySelector(".baris .tombol")) return [...l.querySelectorAll("[data-k]")].find((x) => !x.classList.contains("alir"))?.click(); if (z && !z.querySelector(".baris .tombol")) return z.querySelector(`[data-s="${["Bintang", "Penyu", "Bulan"][z.querySelectorAll(".lubang svg").length]}"]`).click();
  if (e.querySelector(".radio-beres") && window.radioCukup) return e.querySelector(".udah").click();
  [...e.querySelectorAll(".tombol:not(.kedua)")].at(-1)?.click();
}
/** Untuk memotret: kapal diam di p, kamera melihat ke arah q. */
export function pandang(p, q, s = 0.5) { const g = S().game; g.pos.set(...p); g.vel.set(0, 0, 0); g.yaw = Math.atan2(q[0] - p[0], q[2] - p[2]); const a = g.yaw; g.kam.position.set(p[0] - Math.sin(a) * 13, p[1] + 5, p[2] - Math.cos(a) * 13); for (let i = 0; i < s * 30; i++) { g.vel.set(0, 0, 0); g.perbarui(1 / 30); } S().bingkai(1 / 60); }
/** Mulai lagi dari halaman baru, langsung masuk permainan. */
export async function buka(tahap = "plastik") { for (let i = 0; i < 240 && !document.querySelector(".baru"); i++) await tidur(100); amankan(); window.galat = []; addEventListener("error", (e) => galat.push(e.message)); addEventListener("unhandledrejection", (e) => galat.push("janji: " + (e.reason?.stack ?? e.reason))); await siap(); S().game.progres.tahap = tahap; S().game.eks.tombol(); }
/** Jalankan di belakang; hasilnya dibaca lewat window.hasil. */
export const latar = (f) => { window.hasil = null; f().then((x) => (window.hasil = x ?? "beres"), (e) => (window.hasil = "GAGAL " + e.stack)); };
export const nanti = async (cek, ms = 24000) => { const a = performance.now(); while (!cek() && performance.now() - a < ms) await tidur(60); return { hasil: window.hasil, galat: window.galat, bagian: G.eks.bagian + 1, tugas: G.eks.kini?.tugas }; };
/** Foto bebas: kamera di a melihat ke b, tanpa tampilan. Panggil lagi tanpa isi untuk kembali. */
export function kameraBebas(a, b) { const g = S().game, ui = document.getElementById("ui"); if (!a) { ui.style.opacity = ""; g.bioskop = null; return; } ui.style.opacity = 0; const T = S().THREE, film = { dari: new T.Vector3(...a), lihat: new T.Vector3(...b) }; g.bioskop = film; g.kam.position.copy(film.dari); g.lihat.copy(film.lihat); for (let i = 0; i < 4; i++) S().bingkai(1 / 60); }
/** Buka satu bagian ekspedisi dan lewati percakapan awalnya. */
export async function lompat(id, bagian, lewati = 6) { if (!window.G) await buka(); const g = S().game; if (g.eks.kini) g.eks.henti(); if (id === "harta") for (const x of ["detektif", "penolong", "arkeolog", "malam"]) g.progres.ekspedisi[x] ??= 5; g.progres.ekspedisi[id] = bagian; void g.eks.mulai(id); for (let i = 0; i < lewati * 4; i++) { await tidur(25); if (g.ui.terbuka) await jawab(); g.perbarui(1 / 30); } }
/** Main ekspedisi dengan pilot sampai syarat s(g, lakon) terpenuhi, lalu berhenti supaya bisa dipotret. */
export async function sampai(id, dari, s, batas = 200) { if (!window.G) await buka(); if (G.eks.kini) G.eks.henti(); let kena = false; const log = await ekspedisi(id, { dari, batas, saat: (g, L, t) => !(kena = !!s(g, L, t)) }); S().bingkai(1 / 60); return { kena, log, tugas: G.eks.kini?.tugas, pos: G.pos.toArray().map(Math.round), galat }; }
/** Lembar foto semua kapal lengkap dengan hiasan ekspedisi (jalankan di layar judul). */
export async function lembarHiasan() { for (let i = 0; i < 240 && !document.querySelector(".baru"); i++) await tidur(100); amankan(); const A = await import("/src/armada.ts"); A.aturHiasan(["topi", "pelampung", "bendera", "lentera", "robot", "sirene", "bintang"]); const { adegan, r } = S(), f = adegan.fotoKapal(r); document.getElementById("lembar")?.remove(); const d = document.createElement("div"); d.id = "lembar"; d.style.cssText = "position:fixed;inset:0;z-index:99;background:#2b8ba0;display:grid;grid-template-columns:1fr 1fr 1fr;align-content:center"; d.innerHTML = Object.values(f).map((x) => `<img src="${x}" style="width:100%">`).join(""); document.body.append(d); await tidur(200); }
/** Buka salah satu jendela ekspedisi untuk diperiksa tampilannya. */
export async function jendela(n, isi = {}) {
  if (!window.G) await buka(); const g = S().game; for (let i = 0; i < 12 && g.ui.terbuka; i++) { const e = [...document.querySelectorAll("#ui .tirai, #ui .radio")].at(-1); e?.remove(); g.ui.terbuka--; } const U = await import("/src/ui-ekspedisi.ts"), C = await import("/src/cerita-ekspedisi.ts"), C2 = await import("/src/cerita-ekspedisi-2.ts"), B = await import("/src/biota.ts"), K = await import("/src/bangkai.ts");
  if (n === "pilih") { Object.assign(g.progres.ekspedisi, isi); g.eks.hias(); void U.pilihEkspedisi(g.ui, g.progres, isi.kini ?? null, () => g.eks.hias()); }
  if (n === "coret") void U.papanCoret(g.ui, "Papan Tersangka", C.TERSANGKA.map((t) => ({ ...t, nama: B.cariBiota(t.id).nama, foto: g.ui.potret[t.id] })), C.BUKTI_DETEKTIF, "Tinggal satu. Pelakunya gurita!");
  if (n === "kapal") void U.papanCoret(g.ui, "Kapal Apa Ini?", C.KAPAL_CALON.map((k) => ({ ...k, nama: K.cariBangkai(k.id).nama, foto: `bangkai/${k.id}.webp` })), C.BUKTI_ARKEOLOG, "Tinggal satu nama!");
  if (n === "monster") void U.papanCoret(g.ui, "Siapa Monsternya?", C2.TERSANGKA_MONSTER.map((t) => ({ ...t, nama: t.id === "robot" ? t.nama : B.cariBiota(t.id).nama, foto: t.id === "robot" ? g.ui.fotoBenda.robot : g.ui.potret[t.id] })), C2.BUKTI_MONSTER, "Tinggal satu.");
  if (n === "lampu") void U.tiruBisikan(g.ui, g.ui.fotoBenda.robot, true); if (n === "kabel") void U.sambungKabel(g.ui, C2.MONSTER.kabel); if (n === "simbol") void U.kunciSimbol(g.ui, C2.HARTA.kunci); if (n === "radio") void U.kartuRadio(g.ui, "Pasukan Bersih", C2.RADIO.sampah.akhir, isi.n ?? 3);
  if (n === "album") void U.album(g.ui, ["mandarin", "kudalaut", "kakatua", "hiuperawat", "manta"].map((id) => ({ id: g.ui.potret[id], nama: B.cariBiota(id).nama })));
  if (n === "susun") void U.susunMangkuk(g.ui, C.ARKEOLOG.rakit); if (n === "bisik") void U.tiruBisikan(g.ui, g.ui.potret.bungkuk); if (n === "temuan") void U.kartuTemuan(g.ui, "koin", C.ARKEOLOG.temuan.koin.nama, C.ARKEOLOG.temuan.koin.teks, "Temuan 1 dari 5");
  if (n === "peta") void U.potonganPeta(g.ui, isi.n ?? 2, C.PETA_ROBEK[(isi.n ?? 2) - 1]); if (n === "hadiah") void U.kartuHadiah(g.ui, C.INFO[isi.id ?? "detektif"], false); await tidur(isi.lama ?? 700); const k = document.querySelector("#ui .kertas"); return k && [k.scrollHeight, k.clientHeight, k.scrollWidth, k.clientWidth];
}
