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

export const bunyi = {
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

/** Membacakan teks dengan rekaman. Kalau rekamannya gagal dimuat, dipakai suara bawaan perangkat. tunda = beri jeda (ms) supaya tidak bertabrakan dengan bunyi penemuan. */
export function bacakan(teks: string, tunda = 0) {
  berhentiBaca(); if (bisu || !pemutar) return;
  const ini = giliran; tandaBaca(true); if (tunda) tundaan = window.setTimeout(() => mulaiBaca(teks, ini), tunda); else mulaiBaca(teks, ini);
}
function mulaiBaca(teks: string, ini: number) {
  if (ini !== giliran || !pemutar) return; pemutar.src = `${import.meta.env.BASE_URL}suara/${kodeSuara(teks)}.mp3`;
  pemutar.play().catch((x: unknown) => {
    if (ini !== giliran) return; // sudah ditutup atau berganti teks
    if (x instanceof DOMException && x.name === "NotAllowedError") { tandaBaca(false); return; } suaraPerangkat(teks, ini);
  });
}
export function berhentiBaca() { giliran++; clearTimeout(tundaan); pemutar?.pause(); window.speechSynthesis?.cancel(); tandaBaca(false); }
function suaraPerangkat(teks: string, ini: number) {
  if (!window.speechSynthesis) { tandaBaca(false); return; }
  const u = new SpeechSynthesisUtterance(teks), s = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("id"));
  u.lang = "id-ID"; u.rate = 0.95; if (s) u.voice = s; u.onend = u.onerror = () => { if (ini === giliran) tandaBaca(false); }; speechSynthesis.speak(u);
}
