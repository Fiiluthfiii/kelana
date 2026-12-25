// Musik dan efek dibuat langsung oleh browser (WebAudio). Suara pembaca adalah rekaman di public/suara, dibuat dengan uji/rekam.mjs.
import { kodeSuara } from "./kode-suara";
import { Orkes, type NamaLagu } from "./musik";

let ctx: AudioContext | null = null;
let induk: GainNode;
let saringLaut: BiquadFilterNode;
let bisu = false, tanpaMusik = false;
let musikVol: GainNode, orkes: Orkes, lagu: NamaLagu | null = null, laguBaru: NamaLagu | null = null, langkah = 0, waktu = 0;

export function mulaiSuara() {
  if (ctx) { void ctx.resume(); return; }
  try { ctx = new AudioContext(); } catch { return; }
  induk = ctx.createGain();
  induk.gain.value = bisu ? 0 : 0.5;
  // Pembatas di ujung supaya suara yang bertumpuk tidak pecah.
  const batas = ctx.createDynamicsCompressor(); batas.threshold.value = -6; batas.ratio.value = 12; batas.knee.value = 4; induk.connect(batas).connect(ctx.destination);

  // Deru laut: derau yang disaring, makin dalam makin teredam.
  const buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let b = 0;
  for (let i = 0; i < d.length; i++) { b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5; }
  const derau = ctx.createBufferSource();
  derau.buffer = buf; derau.loop = true;
  saringLaut = ctx.createBiquadFilter();
  saringLaut.type = "lowpass"; saringLaut.frequency.value = 900;
  const vol = ctx.createGain(); vol.gain.value = 0.2;
  derau.connect(saringLaut).connect(vol).connect(induk);
  derau.start();

  musikVol = ctx.createGain(); musikVol.gain.value = 1.25; musikVol.connect(induk); orkes = new Orkes(ctx, musikVol);
  setInterval(jadwal, 60);
  document.addEventListener("visibilitychange", () => void (document.hidden ? ctx!.suspend() : ctx!.resume()));
}

/** Not dijadwalkan sedikit di depan supaya tempo tetap rapat walau gambar sedang sibuk. */
function jadwal() {
  if (!ctx || ctx.state !== "running" || bisu) return;
  if (waktu < ctx.currentTime) waktu = ctx.currentTime + 0.08;
  while (waktu < ctx.currentTime + 0.32) {
    if (laguBaru && laguBaru !== lagu && (!lagu || langkah % 16 === 0)) { lagu = laguBaru; langkah = 0; } // ganti lagu di awal birama
    if (!lagu) return; waktu += orkes.langkah(lagu, langkah++, waktu);
  }
}
export const putarLagu = (n: NamaLagu) => { laguBaru = n; };
/** Kecilkan musik saat ada yang harus dibaca atau didengar. */
let pelan = false, membaca = false;
const aturMusik = () => { if (ctx) musikVol.gain.setTargetAtTime(tanpaMusik ? 0 : membaca ? 0.2 : pelan ? 0.45 : 1.25, ctx.currentTime, 0.25); };
export function pelankan(v: boolean) { if (v !== pelan) { pelan = v; aturMusik(); } }

export function aturKedalaman(meter: number) {
  if (ctx) saringLaut.frequency.setTargetAtTime(Math.max(140, 900 - meter * 0.9), ctx.currentTime, 0.8);
}

/** Bergantian: suara dan musik, suara saja, bisu. */
export function gantiSuara() {
  if (bisu) { bisu = false; tanpaMusik = false; } else if (tanpaMusik) bisu = true; else tanpaMusik = true;
  aturMusik();
  if (ctx) induk.gain.setTargetAtTime(bisu ? 0 : 0.5, ctx.currentTime, 0.05);
  if (bisu) berhentiBaca();
  return bisu ? "Suara mati" : tanpaMusik ? "Tanpa musik" : "Suara nyala";
}

function nada(f: number, tunda: number, lama: number, vol = 0.16, tipe: OscillatorType = "sine", ke = f) {
  if (!ctx) return; vol *= 1.5;
  const t = ctx.currentTime + tunda, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipe; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(g).connect(induk); o.start(t); o.stop(t + lama + 0.05);
}

/** Desis: gelembung, semprotan, dan tinta. ke = nada saringannya di akhir. */
let derauPendek: AudioBuffer | null = null;
function desis(tunda: number, lama: number, vol: number, f: number, ke = f, tipe: BiquadFilterType = "bandpass") {
  if (!ctx) return; const t = ctx.currentTime + tunda; if (!derauPendek) { derauPendek = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const x = derauPendek.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; }
  const s = ctx.createBufferSource(), g = ctx.createGain(), b = ctx.createBiquadFilter(); s.buffer = derauPendek; s.loop = true; b.type = tipe; b.Q.value = 1.1; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(ke, t + lama);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, lama * 0.3)); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); s.connect(b).connect(g).connect(induk); s.start(t, Math.random()); s.stop(t + lama + 0.05);
}
/** Nada panggilan anak paus: rendah, sedang, tinggi. */
export const NADA_BISIK = [196, 294, 440];

export const bunyi = {
  // ekspedisi
  babak: () => [330, 440, 554, 659].forEach((f, i) => nada(f, i * 0.13, 0.7, 0.1, "triangle")),
  lacak: (v: number) => nada(620 + v * 900, 0, 0.07, 0.05 + v * 0.05, "square", 700 + v * 900),
  detak: () => { nada(70, 0, 0.16, 0.34, "sine", 46); nada(62, 0.21, 0.18, 0.26, "sine", 40); },
  tinta: () => { desis(0, 0.9, 0.5, 900, 160, "lowpass"); nada(220, 0, 0.5, 0.12, "sine", 70); },
  semprot: () => desis(0, 0.42, 0.34, 1500, 700),
  gelembung: () => { desis(0, 1.5, 0.42, 500, 2600); for (let i = 0; i < 9; i++) nada(300 + ((i * 137) % 500), i * 0.09, 0.14, 0.08, "sine", 700 + ((i * 211) % 700)); },
  potong: () => { desis(0, 0.12, 0.4, 3200, 1600); nada(520, 0.05, 0.25, 0.1, "triangle", 880); },
  napas: () => { desis(0, 0.7, 0.4, 700, 1900); desis(0.85, 1.1, 0.26, 1500, 420); },
  bisik: (i: number, tunda = 0, pelan = 1) => { const f = NADA_BISIK[i]; nada(f, tunda, 0.75, 0.2 * pelan, "sine", f * (i === 1 ? 1.12 : i ? 1.3 : 0.86)); nada(f * 2.01, tunda + 0.04, 0.6, 0.05 * pelan, "triangle", f * 2.2); },
  orca: () => { nada(900, 0, 0.35, 0.1, "sawtooth", 1500); nada(1500, 0.32, 0.4, 0.09, "sawtooth", 800); },
  mesin: () => { for (let i = 0; i < 12; i++) nada(58, i * 0.13, 0.12, 0.2, "sawtooth", 44); },
  alarm: () => { nada(660, 0, 0.2, 0.12, "square", 640); nada(520, 0.22, 0.2, 0.12, "square", 500); },
  sirene: () => { for (let i = 0; i < 3; i++) { nada(480, i * 1.1, 0.55, 0.11, "triangle", 900); nada(900, i * 1.1 + 0.55, 0.55, 0.11, "triangle", 480); } },
  besi: () => { nada(180, 0, 0.5, 0.16, "square", 120); desis(0, 0.3, 0.2, 2400, 900); },
  hadiah: () => [523, 659, 784, 1047, 784, 1047, 1319, 1568].forEach((f, i) => nada(f, i * 0.1, 0.8, 0.12, "triangle")),
  geram: (l = 1) => { nada(74, 0, 1.5, 0.3 * l, "sawtooth", 46); nada(111, 0.1, 1.2, 0.12 * l, "square", 60); desis(0, 1.4, 0.2 * l, 320, 120, "lowpass"); },
  gempa: () => { desis(0, 2.6, 0.6, 170, 60, "lowpass"); nada(38, 0, 2.4, 0.4, "sine", 27); },
  letus: () => { desis(0, 3.2, 0.7, 900, 90, "lowpass"); nada(60, 0, 2.8, 0.45, "sawtooth", 24); },
  jepret: () => { desis(0, 0.05, 0.5, 4200, 3000); desis(0.1, 0.07, 0.4, 2600, 1800); },
  sengat: () => { for (let i = 0; i < 5; i++) nada(900 + (i % 2) * 500, i * 0.05, 0.05, 0.1, "square"); },
  panggil: () => { nada(523, 0, 0.3, 0.13, "sine", 784); nada(784, 0.3, 0.45, 0.13, "sine", 1047); },
  kode: (i: number) => nada([523, 784, 1175][i], 0, 0.34, 0.12, "triangle"),
  robot: () => [880, 1320, 1100, 1760].forEach((f, i) => nada(f, i * 0.11, 0.1, 0.08, "square")),
  klik: () => nada(520, 0, 0.08, 0.07, "triangle"),
  pindai: () => nada(700, 0, 0.12, 0.05, "sine", 980),
  temu: () => [523, 659, 784, 1047].forEach((f, i) => nada(f, i * 0.09, 0.5, 0.13, "triangle")),
  salah: () => { nada(240, 0, 0.2, 0.12, "triangle", 190); nada(190, 0.16, 0.3, 0.12, "triangle", 150); },
  batas: () => { nada(330, 0, 0.22, 0.13, "triangle"); nada(330, 0.28, 0.22, 0.13, "triangle"); nada(247, 0.56, 0.42, 0.13, "triangle"); },
  misi: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => nada(f, i * 0.12, 0.9, 0.12, "triangle")),
  mati: () => nada(420, 0, 1.4, 0.18, "sawtooth", 38),
  lampu: () => nada(300, 0, 0.09, 0.08, "square", 420),
  sonar: () => { nada(1250, 0, 1.1, 0.14, "sine", 1180); nada(1250, 0.55, 0.9, 0.04, "sine", 1180); },
  turbo: () => { nada(140, 0, 0.7, 0.16, "sawtooth", 620); nada(300, 0.05, 0.6, 0.08, "triangle", 1100); },
  umpan: () => [880, 1175, 1480, 1175].forEach((f, i) => nada(f, i * 0.13, 0.35, 0.08, "sine")),
  ambil: () => nada(420, 0, 0.18, 0.1, "triangle", 840),
  paus: () => { nada(170, 0, 2.6, 0.2, "sine", 88); nada(92, 2.2, 3, 0.2, "sine", 185); },
};

// ---------- pembaca ----------
const pemutar = typeof Audio === "undefined" ? null : new Audio(); let giliran = 0;
const tandaBaca = (v: boolean) => { if (v !== membaca) { membaca = v; aturMusik(); pendengar?.(v); } };
if (pemutar) { pemutar.preload = "auto"; pemutar.onended = () => tandaBaca(false); document.addEventListener("visibilitychange", () => { if (document.hidden) berhentiBaca(); }); }

/** Diberi tahu setiap kali pembaca mulai atau berhenti, supaya tulisan tombolnya ikut berubah. */
let pendengar: ((v: boolean) => void) | null = null, tundaan = 0;
export const saatBaca = (f: (v: boolean) => void) => { pendengar = f; };
export const suaraMati = () => bisu;
// Browser HP hanya mengizinkan suara otomatis dari pemutar yang pernah dipakai saat layar disentuh. Jadi sentuhan pertama memutar rekaman kosong.
const SENTUH = ["pointerup", "click", "keydown"] as const, HENING = "data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==";
function bukaKunci() {
  if (!pemutar) return; const lepas = () => SENTUH.forEach((n) => document.removeEventListener(n, bukaKunci));
  if (membaca) { lepas(); return; } pemutar.src = HENING; pemutar.play().then(lepas, (x: unknown) => { if (x instanceof DOMException && x.name === "AbortError") lepas(); });
}
if (pemutar) SENTUH.forEach((n) => document.addEventListener(n, bukaKunci));

/** Membacakan teks dengan rekaman. Hanya ada satu suara di game ini: suara bawaan browser sengaja tidak pernah dipakai. tunda = beri jeda (ms) supaya tidak bertabrakan dengan bunyi penemuan. */
export function bacakan(teks: string, tunda = 0) {
  berhentiBaca(); if (bisu || !pemutar) return;
  const ini = giliran; tandaBaca(true); if (tunda) tundaan = window.setTimeout(() => mulaiBaca(teks, ini), tunda); else mulaiBaca(teks, ini);
}
/** Kalau internet tersendat, dicoba lagi. Kalau tetap gagal, teksnya cukup dibaca sendiri. */
function mulaiBaca(teks: string, ini: number, coba = 0) {
  if (ini !== giliran || !pemutar) return; const alamat = `${import.meta.env.BASE_URL}suara/${kodeSuara(teks)}.mp3`; pemutar.src = coba ? `${alamat}?coba=${coba}` : alamat;
  pemutar.play().catch((x: unknown) => {
    if (ini !== giliran) return; // sudah ditutup atau berganti teks
    if (x instanceof DOMException && x.name === "NotAllowedError" || coba >= 2) { if (coba >= 2) console.warn("Rekaman suara tidak bisa diputar:", teks); tandaBaca(false); return; }
    tundaan = window.setTimeout(() => mulaiBaca(teks, ini, coba + 1), 350);
  });
}
export function berhentiBaca() { giliran++; clearTimeout(tundaan); pemutar?.pause(); tandaBaca(false); }
