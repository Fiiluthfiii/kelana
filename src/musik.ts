// Musik game: lagu ditulis sebagai not, dimainkan langsung lewat WebAudio. Tiap zona punya lagu sendiri.
export type NamaLagu = "terang" | "senja" | "gelap" | "tegang";
type Alat = "marimba" | "steel" | "suling" | "bel" | "petik" | "tiptoe";
interface Bagian { akor: string[]; melodi?: string[]; alat?: Alat; balas?: string[]; alatBalas?: Alat; drum: 0 | 1 | 2; bas: string }
interface Lagu { bpm: number; ayun: number; bagian: Bagian[]; genjreng: string; suaraAkor: "ukulele" | "pad" | "organ" }

const NADA: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n: string) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n)!; return 440 * 2 ** ((NADA[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) - 4) * 12 - 9) / 12); };
const AKOR: Record<string, string[]> = {
  C: ["C3", "G4", "C5", "E5"], G: ["G2", "G4", "B4", "D5"], Am: ["A2", "A4", "C5", "E5"], F: ["F2", "F4", "A4", "C5"], Dm: ["D3", "F4", "A4", "D5"], Em: ["E2", "G4", "B4", "E5"],
  Dm7: ["D3", "F4", "A4", "C5"], G7: ["G2", "F4", "G4", "B4"], Bb: ["Bb2", "F4", "A4", "D5"], C7: ["C3", "E4", "G4", "Bb4"], Am7: ["A2", "E4", "G4", "C5"],
  Bm: ["B2", "F#4", "B4", "D5"], D: ["D3", "F#4", "A4", "D5"], B7: ["B2", "F#4", "A4", "D#5"],
};

const LAGU: Record<NamaLagu, Lagu> = {
  // Riang seperti musik pantai.
  terang: { bpm: 116, ayun: 0.06, genjreng: "x--x--x-x--x-xx-", suaraAkor: "ukulele", bagian: [
    { akor: ["C", "G", "Am", "F"], drum: 1, bas: "1--5--1-1--5--8-", alat: "marimba", melodi: [
      "E5 - - G5 - - C6 - - B5 - G5 - - - -", "D5 - - G5 - - B5 - - A5 - G5 - - - -", "C5 - - E5 - - A5 - - G5 - E5 - D5 - -", "F5 - - A5 - - G5 - F5 - E5 - D5 - - -"] },
    { akor: ["C", "G", "F", "G"], drum: 2, bas: "1--5--1-1--5--8-", alat: "marimba", melodi: [
      "E5 - - G5 - - C6 - - D6 - C6 - - G5 -", "B5 - - A5 - - G5 - - D5 - G5 - - - -", "A5 - C6 - A5 - F5 - A5 - G5 - E5 - - -", "D5 - E5 - F5 - B4 - C5 - - - - - - -"],
      alatBalas: "steel", balas: ["", "- - - - - - - - - - - - D5 - E5 -", "", "- - - - - - - - - - G5 - E5 - C5 -"] },
    { akor: ["Am", "F", "C", "G"], drum: 2, bas: "1-1--5-81-1--5-3", alat: "steel", melodi: [
      "A5 - A5 - - G5 - E5 - - - - C5 - E5 -", "F5 - F5 - - E5 - C5 - - - - A4 - C5 -", "G5 - G5 - - E5 - G5 - - C6 - - - - -", "B5 - A5 - G5 - - D5 - - - - D5 - G5 -"],
      alatBalas: "marimba", balas: ["- - - - - - - - E6 - C6 - - - - -", "- - - - - - - - C6 - A5 - - - - -", "- - - - - - - - - - - - E6 D6 C6 -", ""] },
    { akor: ["Am", "F", "G", "C"], drum: 2, bas: "1-1--5-81-1--5-3", alat: "steel", melodi: [
      "A5 - A5 - - B5 - C6 - - - - A5 - G5 -", "F5 - A5 - - C6 - A5 - - - - F5 - E5 -", "D5 - G5 - - B5 - D6 - - B5 - G5 - A5 B5", "C6 - - G5 - - E5 - C5 - - - - - - -"] },
    { akor: ["F", "G", "C", "Am"], drum: 1, bas: "1--1--5-1--1--5-", alat: "suling", melodi: [
      "A5 - - - - - C6 - - - A5 - - - - -", "B5 - - - - - D6 - - - B5 - - - - -", "G5 - - E5 - - G5 - - - - - E5 - G5 -", "A5 - - - - - - - G5 - E5 - D5 - C5 -"],
      alatBalas: "marimba", balas: ["F5 - A5 - C6 - A5 - F5 - A5 - C6 - A5 -", "G5 - B5 - D6 - B5 - G5 - B5 - D6 - B5 -", "E5 - G5 - C6 - G5 - E5 - G5 - C6 - G5 -", "E5 - A5 - C6 - A5 - E5 - A5 - C6 - B5 -"] },
    { akor: ["F", "G", "C", "G"], drum: 2, bas: "1--5--1-1--5--8-", alat: "marimba", melodi: [
      "C6 - A5 - F5 - A5 - C6 - - D6 - C6 - -", "B5 - G5 - D5 - G5 - B5 - - C6 - B5 - -", "E6 - - D6 - - C6 - - G5 - E5 - G5 - -", "D6 - - C6 - - B5 - A5 - B5 - G5 - - -"] },
  ] },
  // Santai dan nge-groove, buat laut yang mulai remang.
  senja: { bpm: 98, ayun: 0.16, genjreng: "x-----x---x-----", suaraAkor: "pad", bagian: [
    { akor: ["Dm7", "G7", "Bb", "C7"], drum: 1, bas: "1--1--5-7--1--5-", alat: "bel", melodi: [
      "D5 - - F5 - - A5 - - - G5 - F5 - - -", "G5 - - F5 - - D5 - - - - - C5 - D5 -", "F5 - - A5 - - C6 - - - Bb5 - A5 - - -", "G5 - - E5 - - G5 - - - - - - - - -"] },
    { akor: ["Dm7", "G7", "Bb", "Am7"], drum: 2, bas: "1-11--5-7--1--5-", alat: "bel", melodi: [
      "A5 - - C6 - - D6 - - - C6 - A5 - - -", "G5 - - A5 - - B5 - - - A5 - G5 - - -", "F5 - A5 - D6 - - C6 - - A5 - F5 - - -", "E5 - - G5 - - A5 - - - - - - - - -"],
      alatBalas: "petik", balas: ["- - - - - - - - D5 - F5 - A5 - D5 -", "- - - - - - - - B4 - D5 - G5 - - -", "- - - - - - - - D5 - F5 - Bb5 - - -", "- - - - - - - - E5 - A5 - C6 - E6 -"] },
    { akor: ["Bb", "C7", "Dm7", "Dm7"], drum: 2, bas: "1-1-5-8-1-1-5-7-", alat: "steel", melodi: [
      "D5 - F5 - A5 - - - F5 - A5 - Bb5 - - -", "E5 - G5 - Bb5 - - - G5 - Bb5 - C6 - - -", "A5 - - F5 - - D5 - - F5 - A5 - - - -", "- - A5 - G5 - F5 - D5 - C5 - D5 - - -"] },
    { akor: ["Bb", "C7", "Am7", "Dm7"], drum: 1, bas: "1--1--5-7--1--5-", alat: "suling", melodi: [
      "D6 - - - - - C6 - - - Bb5 - - - A5 -", "G5 - - - - - Bb5 - - - G5 - - - - -", "C6 - - - - - A5 - - - G5 - - - E5 -", "F5 - - - E5 - D5 - - - - - - - - -"],
      alatBalas: "petik", balas: ["D5 - F5 - Bb4 - F5 - D5 - F5 - Bb4 - F5 -", "E5 - G5 - C5 - G5 - E5 - G5 - C5 - G5 -", "E5 - G5 - A4 - G5 - E5 - G5 - A4 - G5 -", "D5 - F5 - A4 - F5 - D5 - F5 - A5 - D6 -"] },
  ] },
  // Berjinjit penasaran, bukan menakutkan.
  gelap: { bpm: 104, ayun: 0.12, genjreng: "----x-------x---", suaraAkor: "organ", bagian: [
    { akor: ["Em", "Em", "Am", "B7"], drum: 1, bas: "1---5---1---5-8-", alat: "tiptoe", melodi: [
      "E5 - G5 - B5 - G5 - E5 - - - D#5 - E5 -", "G5 - - - F#5 - E5 - B4 - - - - - - -", "A4 - C5 - E5 - C5 - A5 - - - G5 - A5 -", "F#5 - - - D#5 - F#5 - B4 - - - - - - -"] },
    { akor: ["Em", "C", "D", "B7"], drum: 2, bas: "1--15---1--15-8-", alat: "tiptoe", melodi: [
      "E5 - G5 - B5 - E6 - - - D6 - B5 - - -", "C6 - B5 - G5 - E5 - - - G5 - - - - -", "D6 - C6 - A5 - F#5 - - - A5 - - - - -", "B5 - A5 - F#5 - D#5 - B4 - - - - - - -"],
      alatBalas: "bel", balas: ["- - - - - - - - B5 - - - E6 - - -", "- - - - - - - - - - - - C6 - E6 -", "- - - - - - - - - - - - A5 - D6 -", "- - - - - - - - D#6 - - - F#6 - - -"] },
    { akor: ["Am", "Em", "C", "D"], drum: 2, bas: "1-1---5-1-1---8-", alat: "bel", melodi: [
      "E5 - - A5 - - C6 - - - B5 - A5 - - -", "G5 - - B5 - - E6 - - - - - D6 - B5 -", "C6 - - G5 - - E5 - - - G5 - C6 - - -", "D6 - - C6 - - A5 - - - F#5 - - - - -"],
      alatBalas: "petik", balas: ["A4 - C5 - E5 - C5 - A4 - C5 - E5 - C5 -", "E4 - G4 - B4 - G4 - E4 - G4 - B4 - G4 -", "C5 - E5 - G5 - E5 - C5 - E5 - G5 - E5 -", "D5 - F#5 - A5 - F#5 - D5 - F#5 - A5 - C6 -"] },
    { akor: ["Em", "D", "C", "B7"], drum: 1, bas: "1---1-5-1---1-5-", alat: "suling", melodi: [
      "B5 - - - - - G5 - - - E5 - - - - -", "A5 - - - - - F#5 - - - D5 - - - - -", "G5 - - - - - E5 - - - C5 - E5 - G5 -", "F#5 - - - - - - - D#5 - - - B4 - - -"],
      alatBalas: "tiptoe", balas: ["E5 - - B4 - - E5 - - - B4 - E5 - - -", "D5 - - A4 - - D5 - - - A4 - D5 - - -", "C5 - - G4 - - C5 - - - G4 - C5 - - -", "B4 - - F#4 - - B4 - - - D#5 - F#5 - - -"] },
  ] },
  // Kejar-kejaran dan penyelamatan: cepat dan berdebar, tapi tetap riang supaya tidak menakutkan.
  tegang: { bpm: 142, ayun: 0, genjreng: "x--x--x-x--x--x-", suaraAkor: "organ", bagian: [
    { akor: ["Em", "Em", "C", "D"], drum: 2, bas: "1-1-1-5-1-1-1-8-", alat: "tiptoe", melodi: [
      "E5 - E5 - G5 - E5 - B5 - - - A5 - G5 -", "E5 - E5 - G5 - E5 - D5 - - - E5 - - -", "C5 - C5 - E5 - G5 - C6 - - - B5 - A5 -", "D5 - F#5 - A5 - D6 - - - C6 - A5 - F#5 -"] },
    { akor: ["Em", "Em", "Am", "B7"], drum: 2, bas: "1-1-5-1-1-1-8-5-", alat: "petik", melodi: [
      "B5 - - B5 - - B5 - A5 - G5 - A5 - B5 -", "E6 - - - D6 - B5 - - - G5 - A5 - B5 -", "C6 - - C6 - - C6 - B5 - A5 - B5 - C6 -", "B5 - - A5 - - F#5 - D#5 - F#5 - A5 - B5 -"],
      alatBalas: "marimba", balas: ["E5 - B4 - E5 - B4 - E5 - B4 - E5 - B4 -", "E5 - B4 - E5 - B4 - E5 - B4 - E5 - B4 -", "A4 - E5 - A4 - E5 - A4 - E5 - A4 - E5 -", "B4 - F#4 - B4 - F#4 - B4 - D#5 - F#5 - A5 -"] },
    { akor: ["C", "D", "Em", "Em"], drum: 2, bas: "1-1-1-5-1-1-1-8-", alat: "bel", melodi: [
      "G5 - - - C6 - - - E6 - - - D6 - C6 -", "A5 - - - D6 - - - F#5 - A5 - D6 - - -", "B5 - G5 - E5 - G5 - B5 - G5 - E6 - - -", "D6 - B5 - G5 - B5 - E5 - - - - - - -"],
      alatBalas: "tiptoe", balas: ["C5 - G4 - C5 - G4 - C5 - G4 - C5 - G4 -", "D5 - A4 - D5 - A4 - D5 - A4 - D5 - A4 -", "E5 - B4 - E5 - B4 - E5 - B4 - E5 - B4 -", "E5 - B4 - E5 - B4 - E5 - G5 - B5 - - -"] },
  ] },
};

const terurai = new Map<string, string[]>();
const urai = (s: string) => { let a = terurai.get(s); if (!a) terurai.set(s, (a = s.split(" "))); return a; };

/** Pemutar satu langkah (1/16 ketuk) ke konteks mana pun, jadi bisa diuji tanpa speaker. */
export class Orkes {
  private keluar: GainNode; private gema: GainNode; private derau: AudioBuffer;
  constructor(private c: BaseAudioContext, tujuan: AudioNode) {
    this.keluar = c.createGain(); const rem = c.createDynamicsCompressor(); rem.threshold.value = -16; rem.ratio.value = 4; this.keluar.connect(rem).connect(tujuan);
    this.gema = c.createGain(); this.gema.gain.value = 0.28; const d = c.createDelay(1), b = c.createGain(), s = c.createBiquadFilter(); d.delayTime.value = 0.29; b.gain.value = 0.34; s.type = "lowpass"; s.frequency.value = 2600; this.gema.connect(d).connect(s).connect(b).connect(d); s.connect(this.keluar);
    this.derau = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate); const x = this.derau.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1;
  }
  private nada(f: number, t: number, lama: number, v: number, tipe: OscillatorType, serang = 0.004, gema = false, saring = 0) {
    const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tipe; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + serang); g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(lama, serang + 0.02));
    let n: AudioNode = g; if (saring) { const s = c.createBiquadFilter(); s.type = "lowpass"; s.frequency.value = saring; g.connect(s); n = s; }
    o.connect(g); n.connect(this.keluar); if (gema) n.connect(this.gema); o.start(t); o.stop(t + lama + 0.05); return o;
  }
  private desis(t: number, lama: number, v: number, jenis: BiquadFilterType, f: number) {
    const c = this.c, b = c.createBufferSource(), s = c.createBiquadFilter(), g = c.createGain(); b.buffer = this.derau; s.type = jenis; s.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); b.connect(s).connect(g).connect(this.keluar); b.start(t); b.stop(t + lama + 0.02);
  }
  private alat(a: Alat, n: string, t: number, v: number) {
    const f = hz(n);
    if (a === "marimba") { this.nada(f, t, 0.42, 0.24 * v, "sine", 0.003, true); this.nada(f * 4, t, 0.08, 0.07 * v, "sine", 0.002); this.nada(f / 2, t, 0.25, 0.07 * v, "sine"); }
    else if (a === "steel") { this.nada(f, t, 0.6, 0.17 * v, "sine", 0.006, true); this.nada(f * 2.003, t, 0.42, 0.08 * v, "sine", 0.004, true); this.nada(f * 3.01, t, 0.2, 0.035 * v, "triangle"); }
    else if (a === "bel") { this.nada(f, t, 0.9, 0.14 * v, "sine", 0.004, true); this.nada(f * 2.76, t, 0.3, 0.04 * v, "sine", 0.002, true); this.nada(f * 1.003, t, 0.7, 0.07 * v, "triangle", 0.01, true); }
    else if (a === "petik") this.nada(f, t, 0.24, 0.09 * v, "sawtooth", 0.003, true, 1700);
    else if (a === "tiptoe") { this.nada(f, t, 0.17, 0.2 * v, "triangle", 0.003, true); this.nada(f * 2, t, 0.09, 0.06 * v, "square", 0.002, false, 2600); }
    else { const o = this.nada(f, t, 0.75, 0.13 * v, "triangle", 0.05, true), l = this.c.createOscillator(), g = this.c.createGain(); l.frequency.value = 5.2; g.gain.value = f * 0.007; l.connect(g).connect(o.frequency); l.start(t); l.stop(t + 0.85); }
  }
  /** Mainkan langkah ke-n dari sebuah lagu pada waktu t. Mengembalikan panjang langkah (detik). */
  langkah(nama: NamaLagu, n: number, t0: number) {
    const L = LAGU[nama], s = n % 16, bar = Math.floor(n / 16), B = L.bagian[Math.floor(bar / 4) % L.bagian.length], b = bar % 4, dt = 60 / L.bpm / 4, t = t0 + (s % 2 ? dt * L.ayun * 2 : 0), A = AKOR[B.akor[b]];
    // drum
    if (B.drum) {
      if (s === 0 || s === 8 || (B.drum === 2 && s === 11)) { const o = this.nada(130, t, 0.2, 0.5, "sine", 0.002); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(44, t + 0.11); }
      if (s === 4 || s === 12) { this.desis(t, 0.13, nama === "gelap" ? 0.12 : 0.2, "bandpass", 1900); this.nada(210, t, 0.07, 0.09, "triangle"); }
      if (s % 2 === 0 || B.drum === 2) this.desis(t, s % 4 === 2 ? 0.08 : 0.035, (s % 4 === 2 ? 0.1 : 0.045) * (nama === "gelap" ? 0.6 : 1), "highpass", 7200);
      if (nama === "terang" && "x--x--x---x-x---"[s] === "x") this.nada(s % 3 ? 420 : 330, t, 0.1, 0.09, "sine", 0.002); // bongo
      if (nama === "gelap" && (s === 6 || s === 14)) this.nada(1250, t, 0.045, 0.05, "sine", 0.002, true); // balok kayu
      if (b === 3 && s >= 12 && B.drum === 2) this.nada(260 - (s - 12) * 35, t, 0.12, 0.16, "sine", 0.002); // isian
    }
    // bas dan akor
    const x = B.bas[s]; if (x !== "-") { const f = hz(A[0]) * (x === "5" ? 1.5 : x === "8" ? 2 : x === "7" ? 0.8909 * 2 : x === "3" ? 1.26 : 1); this.nada(f, t, dt * 2.4, 0.34, "triangle", 0.006, false, 700); this.nada(f * 2, t, dt * 1.2, 0.05, "sawtooth", 0.004, false, 900); }
    if (L.genjreng[s] === "x") A.slice(1).forEach((k, i) => { if (L.suaraAkor === "ukulele") this.nada(hz(k), t + i * 0.012, 0.2, 0.05, "sawtooth", 0.003, false, 2300); else if (L.suaraAkor === "pad") this.nada(hz(k), t, dt * 6, 0.04, "sawtooth", 0.06, true, 1100); else this.nada(hz(k) / 2, t, 0.16, 0.06, "square", 0.006, true, 950); });
    const m = B.melodi?.[b] && urai(B.melodi[b])[s]; if (m && m !== "-") this.alat(B.alat!, m, t, s % 4 === 0 ? 1.08 : 0.92);
    const w = B.balas?.[b] && urai(B.balas[b])[s]; if (w && w !== "-") this.alat(B.alatBalas!, w, t, 0.55);
    return dt;
  }
}
/** Periksa semua not, dipakai uji. */
export function periksaLagu() {
  const salah: string[] = [];
  for (const [n, L] of Object.entries(LAGU)) L.bagian.forEach((B, i) => { if (B.bas.length !== 16) salah.push(`${n}${i} bas`); for (const a of B.akor) if (!AKOR[a]) salah.push(a); for (const m of [...(B.melodi ?? []), ...(B.balas ?? [])]) if (m) { const u = urai(m); if (u.length !== 16) salah.push(`${n}${i} ${u.length}: ${m}`); u.forEach((k) => { if (k !== "-" && !(hz(k) > 60 && hz(k) < 3000)) salah.push(k); }); } });
  return salah;
}
