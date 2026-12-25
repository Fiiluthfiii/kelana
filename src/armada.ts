// Armada kapal selam: enam bentuk, satu kokpit yang sama. Semuanya menghadap +z.
import * as THREE from "three";
import { hd, kepala } from "./hd";
import { spritePendar } from "./model";
import type { IdHiasan } from "./cerita-ekspedisi";
import { gerakKain, modelKain, modelPelampung, modelTiangBendera, modelTopi } from "./model-ekspedisi";
import { modelBintang, modelLentera, modelRobot, modelSirene } from "./model-ekspedisi-2";
import { Bentuk, bahan, bola, campur, loft, sirip, tentakel, type V3, type Warna } from "./bentuk";

const { sin, cos, PI, abs, min, max } = Math, TAU = PI * 2;

export type IdKapal = "kunang" | "zamrud" | "layang" | "kilat" | "mutiara" | "capit";
/** Kelebihan kecil: pengali terhadap nilai biasa. Tidak ada kapal yang punya kekurangan. */
export interface Sifat { laju: number; belok: number; napas: number; pindai: number; jangkau: number; lampu: number }
export interface InfoKapal { id: IdKapal; nama: string; tiru: string; fakta: string; lebih: string; sifat: Partial<Sifat> }
export const ARMADA: InfoKapal[] = [
  { id: "kunang", nama: "Kunang", tiru: "Meniru kunang-kunang", fakta: "Kecil, kuning, dan membawa lampunya sendiri.", lebih: "Memindai lebih cepat", sifat: { pindai: 1.3 } },
  { id: "zamrud", nama: "Zamrud", tiru: "Meniru penyu hijau", fakta: "Penyu bisa menahan napas berjam-jam saat tidur.", lebih: "Oksigen lebih awet", sifat: { napas: 0.65 } },
  { id: "layang", nama: "Layang", tiru: "Meniru pari manta", fakta: "Manta mengepakkan siripnya seperti sayap burung.", lebih: "Belok lebih lincah", sifat: { belok: 1.25 } },
  { id: "kilat", nama: "Kilat", tiru: "Meniru ikan hiu", fakta: "Badan yang ramping membuat air mudah mengalir.", lebih: "Berenang lebih cepat", sifat: { laju: 1.14 } },
  { id: "mutiara", nama: "Mutiara", tiru: "Meniru kapal peneliti", fakta: "Kapal peneliti sungguhan ada yang memakai bola bening supaya bisa melihat ke segala arah.", lebih: "Memindai dari lebih jauh", sifat: { jangkau: 1.2 } },
  { id: "capit", nama: "Capit", tiru: "Meniru kepiting", fakta: "Kapal peneliti juga punya lengan robot untuk mengambil contoh dari dasar laut.", lebih: "Lampu lebih terang", sifat: { lampu: 1.35 } },
];
const BIASA: Sifat = { laju: 1, belok: 1, napas: 1, pindai: 1, jangkau: 1, lampu: 1 };

const KUNCI = "selam-kapal";
let dipakai: InfoKapal = ARMADA[0];
try { dipakai = ARMADA.find((k) => k.id === localStorage.getItem(KUNCI)) ?? ARMADA[0]; } catch { /* mode privat */ }
export const kapalDipakai = () => dipakai;
export const sifatKapal = (): Sifat => ({ ...BIASA, ...dipakai.sifat });
export function pakaiKapal(id: IdKapal) { dipakai = ARMADA.find((k) => k.id === id)!; try { localStorage.setItem(KUNCI, id); } catch { /* mode privat */ } }
// Hiasan hadiah ekspedisi. punya = yang sudah didapat, lepas = yang sengaja dilepas anak.
const KUNCI_HIASAN = "selam-hiasan"; const hiasan = { punya: [] as IdHiasan[], lepas: [] as IdHiasan[] };
try { const h = JSON.parse(localStorage.getItem(KUNCI_HIASAN) ?? "null"); if (Array.isArray(h?.punya) && Array.isArray(h?.lepas)) Object.assign(hiasan, { punya: h.punya, lepas: h.lepas }); } catch { /* mode privat atau simpanan rusak */ }
const simpanHiasan = () => { try { localStorage.setItem(KUNCI_HIASAN, JSON.stringify(hiasan)); } catch { /* mode privat */ } };
export function aturHiasan(punya: IdHiasan[]) { hiasan.punya = punya; simpanHiasan(); }
export const hiasanDipakai = (id: IdHiasan) => hiasan.punya.includes(id) && !hiasan.lepas.includes(id);
/** Pasang atau lepas satu hiasan. Hasilnya: sekarang terpasang atau tidak. */
export function gantiHiasan(id: IdHiasan) { hiasan.lepas = hiasan.lepas.includes(id) ? hiasan.lepas.filter((x) => x !== id) : [...hiasan.lepas, id]; simpanHiasan(); return hiasanDipakai(id); }

/** Naskah ditulis dengan nama Kunang, lalu diganti nama kapal yang sedang dipakai. "Kunang-kunang" si serangga tetap. */
export const sebut = (teks: string) => teks.replace(/\bKunang\b(?!-)/g, dipakai.nama);

/** Sayap berisi (bukan papan): irisan [x, panjang, tebal], ujungnya disapu ke belakang dan melengkung. */
function sayap(irisan: number[][], sapu: number, lengkung = 0) {
  const g = loft(irisan, 26, 22).rotateY(PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, p.getZ(i) - x * x * sapu); p.setY(i, p.getY(i) + x * x * lengkung); }
  // Irisan di sini urut menjauh, kebalikan dari badan, jadi arah permukaannya dibalik.
  const d = g.index!; for (let i = 0; i < d.count; i += 3) { const a = d.getX(i + 1); d.setX(i + 1, d.getX(i + 2)); d.setX(i + 2, a); }
  g.computeVertexNormals(); return g;
}

/** Yang membedakan tiap kapal. b: badan diam. gerak: bagian yang bergerak. */
interface Rancang { b: Bentuk; cincin: number; baju: number; kokpit?: { z: number; y: number; s: number }; baling: { p: V3; s: number }[]; ekor: V3; gerak: { geo: THREE.BufferGeometry; p: V3; kembar?: boolean; f: (o: THREE.Object3D, t: number) => void }[] }

const cincinBaling = (b: Bentuk, warna: number, p: V3, s: number, kembar = false) => {
  const t = new THREE.TorusGeometry(0.86 * s, 0.11 * s, 10, 40), c = new THREE.CylinderGeometry(0.86 * s, 0.86 * s, 0.35 * s, 40, 1, true);
  if (kembar) b.pasang(t, warna, p).pasang(c, warna, p, [PI / 2, 0, 0]); else b.tambah(t, warna, p).tambah(c, warna, p, [PI / 2, 0, 0]);
};
const lampuDepan = (b: Bentuk, warna: number, x = 0.62, y = -0.72, z = 1.55) => b.pasang(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 18), warna, [x, y, z], [PI / 2, 0, 0]).pasang(bola(0.24, 0.24, 0.1, 16), 0xfffbe2, [x, y, z + 0.25]);
const jendela = (b: Bentuk, bingkai: number, x: number, y: number, z: number, miring = 0.24, r = 0.3) => b.pasang(new THREE.TorusGeometry(r, r * 0.23, 8, 24), bingkai, [x, y, z], [0, PI / 2, miring]).pasang(bola(0.05, r * 0.9, r * 0.9, 16), 0x2c7f96, [x - 0.01, y, z]);

const RANCANG: Record<IdKapal, (rinci: boolean) => Rancang> = {
  kunang(rinci) {
    const kuning: Warna = (p, n) => (rinci && p.z > 1.35 ? 0xffc53d : abs(p.y + 0.22) < 0.13 ? 0xe8553f : p.y < -0.35 ? 0xd88a17 : campur(0xf0a21c, 0xffd152, n.y * 0.5 + 0.6));
    const b = new Bentuk()
      .tambah(loft([[1.7, 0.75, 0.75], [1.5, 1.05, 1.02], [0.6, 1.25, 1.2], [-0.6, 1.2, 1.12], [-1.6, 0.75, 0.72], [-2.15, 0.35, 0.35], [-2.3, 0.2, 0.2]], 60, 40), kuning)
      .tambah(sirip([[-1, 0], [-1.7, 0.95], [-2.4, 0.95], [-2.3, 0]], 0.1), 0xe8553f, [0, 0.6, 0]).tambah(sirip([[-1.2, 0], [-1.8, -0.7], [-2.4, -0.7], [-2.3, 0]], 0.1), 0xc64434, [0, -0.5, 0])
      .pasang(sirip([[0.55, 0], [0.1, 1], [-0.7, 1.05], [-0.6, 0]], 0.12), 0xe8553f, [1, -0.25, -0.5], [0, 0, -PI / 2 - 0.15])
      .tambah(loft([[0.5, 0.05, 0.05], [0.42, 0.38, 0.4], [-0.5, 0.4, 0.42], [-0.85, 0.08, 0.1]], 24, 20), 0xffc53d, [0, 1.25, -0.2])
      .tambah(tentakel([[0, 1.5, -0.35], [0, 2.25, -0.35], [0, 2.3, 0.05]], 0.06, 0.06), 0xb36d12).tambah(bola(0.11, 0.11, 0.11, 10), 0xe8553f, [0, 2.3, 0.1]);
    cincinBaling(b, 0xe8553f, [0, 0, -2.45], 1); lampuDepan(b, 0x86530e); for (const z of [0.35, -0.75]) jendela(b, 0xb36d12, 1.2, 0.3, z);
    return { b, cincin: 0xb36d12, baju: 0xe8553f, baling: [{ p: [0, 0, -2.5], s: 1 }], ekor: [0, 1.55, -2.35], gerak: [] };
  },
  zamrud() {
    // Sisik tempurung: satu baris di tengah, lalu baris samping yang bergeser setengah.
    const tempurung: Warna = (p, n) => {
      if (n.y < -0.15) return 0xf0dfae;
      const baris = Math.floor(abs(p.x) / 0.62 + 0.5), u = (p.z + 0.45) / 0.92 + (baris % 2) * 0.5, tepi = Math.min(abs(u - Math.round(u)) * 0.92, abs(abs(p.x) / 0.62 - baris - 0.5) * 0.62, abs(abs(p.x) / 0.62 - baris + 0.5) * 0.62);
      return campur(0xc9e88f, campur(0x0f6a4a, 0x35b277, n.y * 0.6 + tepi * 1.1).getHex(), THREE.MathUtils.smoothstep(tepi, 0.03, 0.115));
    };
    const kulit: Warna = (p, n) => (sin(p.x * 9) * sin(p.z * 9 + p.x * 3) > 0.45 ? 0x2f8a63 : campur(0xbfe3a0, 0x6cc48b, n.y * 0.6 + 0.6));
    const b = new Bentuk()
      .tambah(bola(1.62, 1.22, 2.05, 120), tempurung, [0, 0.05, -0.55]).tambah(new THREE.TorusGeometry(1, 0.12, 14, 64), 0xf2c75c, [0, -0.12, -0.55], [PI / 2, 0, 0], [1.66, 2.08, 1.1])
      .tambah(loft([[1.6, 0.8, 0.5], [0.6, 1.2, 0.55], [-1, 1.15, 0.5], [-2.3, 0.4, 0.25]], 36, 28), 0xf0dfae, [0, -0.55, 0])
      .pasang(sayap([[0, 0.42, 0.13], [0.5, 0.42, 0.11], [1, 0.26, 0.07], [1.2, 0.06, 0.02]], 0.35, -0.1), kulit, [0.85, -0.45, -1.75])
      .tambah(tentakel([[0, 1.15, -0.5], [0, 1.95, -0.6], [0, 2.05, -0.2]], 0.06, 0.06), 0xc9962c).tambah(bola(0.12, 0.12, 0.12, 12), 0xffd45e, [0, 2.05, -0.14]);
    cincinBaling(b, 0xf2c75c, [0, -0.1, -2.75], 0.78); lampuDepan(b, 0x8a6a1e); b.tambah(new THREE.CylinderGeometry(0.16, 0.22, 0.6, 16), 0x8a6a1e, [0, -0.1, -2.6], [PI / 2, 0, 0]);
    return { b, cincin: 0xd9a63a, baju: 0x2a9a72, baling: [{ p: [0, -0.1, -2.85], s: 0.78 }], ekor: [0, 0.75, -2.35], gerak: [
      { geo: new Bentuk().tambah(sayap([[0, 0.5, 0.18], [0.6, 0.6, 0.16], [1.5, 0.45, 0.1], [2.1, 0.2, 0.05], [2.25, 0.05, 0.02]], 0.28, -0.05), kulit).jadi(), p: [1.25, -0.3, 0.35], kembar: true, f: (o, t) => o.rotation.set(sin(t + 1) * 0.16, -sin(t + 0.6) * 0.2, sin(t) * 0.42 - 0.05) },
    ] };
  },
  layang() {
    const punggung: Warna = (p, n) => (n.y < -0.12 ? 0xf1f4fb : Math.hypot(abs(p.x) - 0.62, p.z + 0.2) < 0.3 ? 0xdfe6ff : campur(0x2b2f86, 0x5b6be0, n.y * 0.5 + 0.4));
    const sisi: Warna = (p, n) => (n.y < -0.1 ? 0xf1f4fb : p.x > 2.75 ? 0x9fd8ff : Math.hypot(((p.x + 4) % 0.7) - 0.35, ((p.z + 6) % 0.7) - 0.35) < 0.1 ? 0xbfd0ff : campur(0x2b2f86, 0x5b6be0, 0.75 - p.x * 0.12));
    const b = new Bentuk()
      .tambah(loft([[1.7, 0.8, 0.75], [1.45, 1.08, 0.98], [0.5, 1.35, 0.95], [-0.8, 1.15, 0.72], [-1.9, 0.6, 0.42], [-2.5, 0.2, 0.18]], 60, 40), punggung)
      .pasang(tentakel([[0.8, -0.55, 1.35], [1.05, -0.55, 1.95], [0.95, -0.6, 2.5], [0.72, -0.62, 2.7]], 0.24, 0.07, 20, 14), 0x3a40a0)
      .tambah(tentakel([[0, 0.05, -2.3], [0, 0.2, -3.2], [0, 0.15, -4.1], [0, 0.35, -4.9]], 0.16, 0.03, 24, 10), 0x2b2f86)
      .tambah(sirip([[-1.1, 0], [-1.9, 0.75], [-2.35, 0.7], [-2.2, 0]], 0.1), 0x9fd8ff, [0, 0.3, 0])
      .pasang(new THREE.CylinderGeometry(0.2, 0.3, 0.9, 20), 0x2a2d6e, [0.78, -0.42, -1.9], [PI / 2, 0, 0]);
    cincinBaling(b, 0x9fd8ff, [0.78, -0.42, -2.3], 0.5, true); lampuDepan(b, 0x2a2d6e, 0.5, -0.8, 1.5); jendela(b, 0x9fd8ff, 1.22, 0.4, 0.55, 0.45, 0.24);
    return { b, cincin: 0x9fd8ff, baju: 0x6a5be0, baling: [{ p: [0.78, -0.42, -2.35], s: 0.5 }, { p: [-0.78, -0.42, -2.35], s: 0.5 }], ekor: [0, 1.1, -2.25], gerak: [
      { geo: new Bentuk().tambah(sayap([[0, 1.35, 0.32], [0.9, 1.15, 0.24], [2, 0.7, 0.13], [2.9, 0.28, 0.06], [3.2, 0.05, 0.02]], 0.17, 0.03), sisi).jadi(), p: [0.85, 0, -0.25], kembar: true, f: (o, t) => o.rotation.set(sin(t * 0.8 + 1.2) * 0.06, 0, sin(t * 0.8) * 0.3 + 0.08) },
    ] };
  },
  kilat() {
    const kulit: Warna = (p, n) => {
      if (p.y < -0.28 + sin(p.z * 2.2) * 0.08) return 0xf4f7f6;
      for (const z of [0.35, 0.1, -0.15, -0.4]) if (abs(p.z - z - p.y * 0.12) < 0.05 && p.y < 0.5 && abs(p.x) > 0.6) return 0x223d52;
      return abs(p.y + 0.2 - sin(p.z * 2.2) * 0.08) < 0.06 ? 0xffb52e : campur(0x2f6286, 0x6aa9cc, n.y * 0.5 + 0.45);
    };
    const biru: Warna = (p, n) => campur(0x2f6286, 0x6aa9cc, n.y * 0.3 + 0.35 + abs(p.y) * 0.1);
    const b = new Bentuk()
      .tambah(loft([[1.7, 0.78, 0.76], [1.45, 1.04, 1.02], [0.4, 1.22, 1.22], [-0.9, 0.98, 0.98], [-2.1, 0.5, 0.52], [-3, 0.2, 0.24]], 72, 44), kulit)
      .tambah(sirip([[0.45, 0], [-0.35, 1.05], [-0.95, 1.45], [-0.85, 0.7], [-0.95, 0]], 0.16), 0x2f6286, [0, 1, 0]).tambah(sirip([[-1.9, 0], [-2.3, 0.42], [-2.55, 0.42], [-2.45, 0]], 0.1), 0x2f6286, [0, 0.42, 0])
      .pasang(sayap([[0, 0.55, 0.13], [0.7, 0.42, 0.1], [1.4, 0.22, 0.05], [1.7, 0.05, 0.02]], 0.38, -0.12), biru, [0.95, -0.4, 0.1])
      .pasang(sayap([[0, 0.26, 0.07], [0.5, 0.14, 0.04], [0.65, 0.04, 0.02]], 0.5, -0.1), biru, [0.5, -0.3, -1.9])
      .mata(0.72, 0.86, 0.8, 0.19, 0x14202c);
    // gigi ramah di bawah kaca
    for (const [n, arah, r] of [[9, -1, 0.92], [8, 1, 0.92]]) for (let i = 0; i < n; i++) { const a = (arah * PI) / 2 + (i - (n - 1) / 2) * 0.26; b.tambah(new THREE.ConeGeometry(0.12, 0.27, 14).scale(1, 1, 0.55), 0xffffff, [cos(a) * r, sin(a) * r, 1.66], [0, 0, a + PI / 2]); }
    lampuDepan(b, 0x223d52, 0.78, -0.85, 1.05);
    return { b, cincin: 0x223d52, baju: 0xffb52e, baling: [], ekor: [0, 2.2, -0.95], gerak: [
      { geo: new Bentuk().tambah(sirip([[0.25, 0], [-0.5, 0.75], [-1.15, 1.6], [-1.3, 1.5], [-0.85, 0.5], [-0.75, 0], [-0.95, -0.5], [-1.1, -1], [-0.95, -1.05], [-0.35, -0.5]], 0.14), biru).tambah(loft([[0.5, 0.22, 0.26], [0, 0.16, 0.22], [-0.6, 0.05, 0.12]], 16, 16), biru).jadi(), p: [0, 0, -2.85], f: (o, t) => o.rotation.set(0, sin(t * 1.5) * 0.42, 0) },
    ] };
  },
  mutiara() {
    const putih: Warna = (_, n) => campur(0xc9d6da, 0xffffff, n.y * 0.5 + 0.6), ponton: Warna = (p, n) => (abs(p.z + 1.55) < 0.16 || abs(p.z - 0.95) < 0.12 ? 0xff7a2e : campur(0xb9c8ce, 0xffffff, n.y * 0.5 + 0.6));
    const b = new Bentuk()
      .tambah(loft([[0.7, 0.5, 0.5], [0.3, 0.95, 0.9], [-0.6, 1, 0.95], [-1.5, 0.8, 0.75], [-2.1, 0.3, 0.3], [-2.2, 0.1, 0.1]], 48, 36), putih, [0, 0.05, 0])
      .pasang(loft([[1.75, 0.06, 0.06], [1.6, 0.3, 0.3], [1.1, 0.46, 0.46], [-1.6, 0.46, 0.46], [-2.2, 0.32, 0.32], [-2.45, 0.06, 0.06]], 60, 28), ponton, [1.42, -0.85, 0])
      .tambah(loft([[0.35, 0.05, 0.05], [0.25, 0.42, 0.5], [-0.7, 0.42, 0.5], [-1.1, 0.08, 0.1]], 24, 24), 0xff7a2e, [0, 1.15, -0.5]).tambah(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 28), 0xffffff, [0, 1.66, -0.65])
      .tambah(tentakel([[0, 1.6, -1.1], [0, 2.5, -1.15]], 0.04, 0.03, 6, 8), 0x55676f).tambah(bola(0.1, 0.1, 0.1, 10), 0xff7a2e, [0, 2.52, -1.15])
      .tambah(tentakel([[-0.95, 1.05, 0.55], [-0.6, 1.55, 0.6], [0.6, 1.55, 0.6], [0.95, 1.05, 0.55]], 0.06, 0.06, 24, 8), 0x55676f);
    for (const z of [0.6, -1.3]) b.pasang(tentakel([[0.6, -0.4, z], [1.05, -0.6, z], [1.42, -0.75, z]], 0.13, 0.13, 10, 10), 0x55676f);
    for (const x of [0.25, 0.72]) b.pasang(new THREE.CylinderGeometry(0.17, 0.12, 0.3, 16), 0x55676f, [x, 1.58 - x * 0.1, 0.72], [PI / 2, 0, 0]).pasang(bola(0.14, 0.14, 0.06, 14), 0xfffbe2, [x, 1.58 - x * 0.1, 0.88]);
    b.pasang(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 20), 0xff7a2e, [1.3, 0.45, -1.35], [PI / 2, 0, 0]).pasang(tentakel([[0.7, 0.3, -1.2], [1.3, 0.42, -1.3]], 0.1, 0.1, 6, 8), 0x55676f); cincinBaling(b, 0xff7a2e, [1.3, 0.45, -1.8], 0.55, true);
    return { b, cincin: 0xff7a2e, baju: 0x1f7fb0, kokpit: { z: 1.12, y: 0.1, s: 1.24 }, baling: [{ p: [1.3, 0.45, -1.85], s: 0.55 }, { p: [-1.3, 0.45, -1.85], s: 0.55 }], ekor: [0, 1.15, -1.7], gerak: [] };
  },
  capit() {
    const merah: Warna = (p, n) => (n.y < -0.3 ? 0xffd9a8 : n.y > 0.2 && sin(p.x * 5.2) * sin(p.z * 5.2 + 1) > 0.72 ? 0xffb27a : campur(0xb92f26, 0xff6a48, n.y * 0.5 + 0.5)), kaki: Warna = (p) => campur(0xff7a52, 0xa3271f, -p.y * 0.7);
    const b = new Bentuk()
      .tambah(bola(1.72, 1.05, 1.62, 60), merah, [0, 0, -0.55]).tambah(loft([[1.7, 0.78, 0.76], [1.45, 1.04, 0.98], [0.5, 1.2, 0.95], [-0.4, 0.8, 0.6]], 30, 36), merah)
      .pasang(tentakel([[0.5, 0.8, 0.35], [0.62, 1.35, 0.5], [0.66, 1.65, 0.6]], 0.11, 0.09, 12, 12), 0xff6a48).mata(0.66, 1.82, 0.62, 0.26, 0x14202c)
      .pasang(new THREE.CylinderGeometry(0.26, 0.36, 0.7, 20), 0x7c1f1a, [0.72, 0.15, -2], [PI / 2, 0, 0]);
    for (let i = 0; i < 3; i++) { const z = 0.1 - i * 0.72, m = (i - 1) * -0.35; b.pasang(tentakel([[1.35, -0.25, z], [2.15, 0.12, z + m * 0.6], [2.5, -0.65, z + m], [2.55, -1.3, z + m * 1.2]], 0.17, 0.05, 20, 10), kaki); }
    cincinBaling(b, 0xffc35a, [0.72, 0.15, -2.35], 0.56, true); lampuDepan(b, 0x7c1f1a, 0.55, -0.78, 1.5);
    const lengan = new Bentuk().tambah(tentakel([[0, 0, 0], [0.75, 0.05, 0.35], [1, -0.02, 1.05]], 0.24, 0.17, 20, 14), 0xe04a36).tambah(bola(0.24, 0.24, 0.24, 18), 0xffc35a, [0.76, 0.05, 0.36]);
    const jepit = (s: number) => lengan.tambah(loft([[1.05, 0.03, 0.04, 0], [0.85, 0.12, 0.11, 0.02], [0.4, 0.22, 0.26, 0], [0, 0.18, 0.2, 0], [-0.15, 0.05, 0.05, 0]], 24, 18), (p) => campur(0xff6a48, 0xfff0d8, (p.z - 1.75) * 1.6), [1 + s * 0.13, 0, 1.12], [0, s * 0.32, 0]);
    jepit(1); jepit(-1);
    return { b, cincin: 0xffc35a, baju: 0xe04a36, baling: [{ p: [0.72, 0.15, -2.4], s: 0.56 }, { p: [-0.72, 0.15, -2.4], s: 0.56 }], ekor: [0, 0.95, -1.7], gerak: [
      { geo: lengan.jadi(), p: [1.35, -0.3, 0.55], kembar: true, f: (o, t) => o.rotation.set(sin(t * 0.7) * 0.16 - 0.06, sin(t * 0.55 + 1) * 0.14, sin(t * 0.7 + 2) * 0.08) },
    ] };
  },
};

/** Letak hiasan di tiap kapal. topi: x, y, z, besar, miring. pelampung: x, y, z, besar. bendera: z pangkal tiangnya. */
const LETAK_HIASAN: Record<IdKapal, { topi: number[]; pelampung: number[]; bendera: number }> = {
  kunang: { topi: [0, 0.86, 1.75, 0.7, 0.3], pelampung: [1.2, 0.05, 0.35, 0.6], bendera: -1.5 }, zamrud: { topi: [0, 0.86, 1.75, 0.7, 0.3], pelampung: [1.42, 0.2, 0.75, 0.55], bendera: -1.45 },
  layang: { topi: [0, 0.86, 1.75, 0.7, 0.3], pelampung: [1.18, 0.25, 0.5, 0.55], bendera: -0.9 }, kilat: { topi: [0, 0.86, 1.75, 0.7, 0.3], pelampung: [1.16, 0.15, 0.75, 0.55], bendera: -1.6 },
  mutiara: { topi: [0, 1.2, 1.25, 0.72, 0.35], pelampung: [1.42, 0.25, -0.4, 0.62], bendera: -0.5 }, capit: { topi: [0, 1.22, 1.45, 0.8, 0.25], pelampung: [1.1, 0.3, -0.5, 0.5], bendera: -1.2 },
};
export class Kapal extends THREE.Group {
  readonly moncong = new THREE.Vector3(0, -0.55, 2.35);
  readonly lensa = spritePendar(0xfff0c0, 2.2); pilot?: THREE.Group; jenis: IdKapal = "kunang";
  private ekor = spritePendar(0xff6a4a, 0.75); private rangka = new THREE.Group(); private baling: THREE.Object3D[] = []; private gerak: ((t: number) => void)[] = []; private kepak = 0; private emas = false; private cat!: THREE.Material;
  /** rinci: versi dekat dengan material HD, dipakai di layar judul. */
  constructor(private rinci = false, jenis: IdKapal = "kunang") {
    super(); this.rotation.order = "YXZ"; this.lensa.position.copy(this.moncong); this.lensa.visible = !rinci; this.add(this.rangka, this.lensa, this.ekor); this.ganti(jenis);
  }
  /** Ganti bentuk. Lampu dan benda lain yang menempel di grup ini tetap terpasang. */
  ganti(jenis: IdKapal) {
    this.kosongkan(); this.jenis = jenis; const rinci = this.rinci, d = RANCANG[jenis](rinci), r = this.rangka, k = d.kokpit ?? { z: 1.55, y: 0, s: 1 };
    const cat = (this.cat = rinci ? hd("cat") : bahan({ kasar: 0.03, kilap: 0.8 }, true)), pasang = (g: THREE.BufferGeometry, m: THREE.Material, ke: THREE.Object3D = r) => { const x = new THREE.Mesh(g, m); x.castShadow = x.receiveShadow = rinci; ke.add(x); return x; };
    // kokpit: pilot, kaca, dan cincin
    const kok = new THREE.Group(); kok.position.set(0, k.y, k.z); kok.scale.setScalar(k.s); r.add(kok);
    d.b.tambah(new THREE.TorusGeometry(0.98 * k.s, 0.13 * k.s, 12, 40), d.cincin, [0, k.y, k.z]);
    if (rinci) {
      this.pilot = kepala({ kulit: 0xb9794f, rambut: 0x1d1210, tua: false }); this.pilot.position.set(0, 0.12, 0.07); this.pilot.scale.setScalar(0.92); kok.add(this.pilot);
      pasang(new Bentuk().tambah(bola(0.5, 0.42, 0.36, 32), d.baju, [0, -0.62, 0]).tambah(new THREE.TorusGeometry(0.16, 0.06, 14, 36), 0xfff0d0, [0, -0.25, 0.05], [PI / 2, 0, 0]).jadi(), hd("kain"), kok);
      // dinding dalam kabin dan lampu panel
      const dalam = new THREE.Mesh(new THREE.SphereGeometry(0.97, 40, 24, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0x2f5560, roughness: 0.6, side: THREE.BackSide })); dalam.rotation.x = -PI / 2; dalam.position.z = -0.05; kok.add(dalam);
      for (let i = 0; i < 7; i++) { const a = 0.5 + i * 0.36, l = new THREE.Mesh(bola(0.035, 0.035, 0.02, 10), new THREE.MeshBasicMaterial({ color: [0xffb43c, 0x6ff0d8, 0xff6a4a][i % 3] })); l.position.set(cos(a) * 0.72, sin(a) * 0.72, -0.63); kok.add(l); }
      const hangat = new THREE.PointLight(0xffc27a, 1.6, 2.6, 1.5); hangat.position.set(0.25, 0.55, 0.65); kok.add(hangat);
    } else {
      const q = (x: number, y: number, z: number): V3 => [x * k.s, y * k.s + k.y, (z - 1.55) * k.s + k.z];
      d.b.tambah(bola(0.42, 0.45, 0.34, 18), d.baju, q(0, -0.45, 1.6), [0, 0, 0], k.s).tambah(bola(0.36, 0.38, 0.34, 20), 0xc98a5e, q(0, 0.16, 1.68), [0, 0, 0], k.s).tambah(bola(0.4, 0.38, 0.37, 20), 0x2c1b17, q(0, 0.26, 1.58), [0, 0, 0], k.s).pasang(bola(0.045, 0.06, 0.03, 8), 0x140f0f, q(0.13, 0.15, 2.01), [0, 0, 0], [k.s, k.s, k.s]);
    }
    this.badan = pasang(d.b.jadi(), cat);
    const kaca = new THREE.Mesh(new THREE.SphereGeometry(0.96, 32, 20, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ color: 0xa8f0f5, transparent: true, opacity: rinci ? 0.13 : 0.24, roughness: 0.03, depthWrite: false })); kaca.rotation.x = PI / 2; kok.add(kaca);
    // baling-baling
    if (d.baling.length) {
      const bl = new Bentuk().tambah(bola(0.17, 0.17, 0.25, 12), 0x86530e); for (let i = 0; i < 4; i++) bl.tambah(new THREE.BoxGeometry(0.2, 0.66, 0.05), 0xe6f1ee, [sin((i * PI) / 2) * 0.4, cos((i * PI) / 2) * 0.4, 0], [0.5, 0, (-i * PI) / 2]);
      const geo = bl.jadi(), m = rinci ? hd("logam") : bahan(); for (const x of d.baling) { const o = pasang(geo, m); o.position.set(...x.p); o.scale.setScalar(x.s); this.baling.push(o); }
    }
    // sirip, sayap, ekor, dan lengan yang bergerak. Sisi kiri cerminan sisi kanan.
    for (const x of d.gerak) for (const s of x.kembar ? [1, -1] : [1]) { const cermin = new THREE.Group(), o = pasang(x.geo, cat, cermin); cermin.scale.x = s; cermin.position.set(x.p[0] * s, x.p[1], x.p[2]); r.add(cermin); this.gerak.push((t) => x.f(o, t)); }
    this.ekor.position.set(...d.ekor); this.gerak.forEach((f) => f(this.kepak)); if (this.emas) this.emaskan(); this.hias();
  }
  private badan: THREE.Mesh | null = null; private hiasan = new THREE.Group(); private kain: THREE.Mesh | null = null;
  /** Pasang hiasan hadiah ekspedisi. Letaknya diukur dari badan kapal, jadi pas di semua bentuk. */
  hias() {
    const h = this.hiasan; h.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }); h.clear(); this.kain = null; if (!this.badan) return; if (!h.parent) this.add(h);
    const p = this.badan.geometry.attributes.position, atas = (z0: number, z1: number, x = 0) => { let y = -9, z = (z0 + z1) / 2; for (let i = 0; i < p.count; i++) { const Z = p.getZ(i); if (Z > z0 && Z < z1 && abs(p.getX(i) - x) < 0.3 && p.getY(i) > y) { y = p.getY(i); z = Z; } } return { y, z }; };
    const taruh = (g: THREE.BufferGeometry, x: number, y: number, z: number, s: number, gerak = {}) => { const m = new THREE.Mesh(g, this.rinci ? new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, side: THREE.DoubleSide }) : bahan({ kilap: 0.5, kasar: 0.1, ...gerak })); m.position.set(x, y, z); m.scale.setScalar(s); m.castShadow = this.rinci; h.add(m); return m; };
    const T = LETAK_HIASAN[this.jenis];
    if (hiasanDipakai("topi")) { const m = taruh(modelTopi(), T.topi[0], T.topi[1], T.topi[2], T.topi[3]); m.rotation.x = T.topi[4] ?? 0; }
    if (hiasanDipakai("pelampung")) for (const s of [1, -1]) taruh(modelPelampung(), s * T.pelampung[0], T.pelampung[1], T.pelampung[2], T.pelampung[3]);
    if (hiasanDipakai("bendera")) { const a = atas(T.bendera - 0.2, T.bendera + 0.2); taruh(modelTiangBendera(), 0, a.y - 0.08, T.bendera, 1.05); this.kain = taruh(modelKain(), 0, a.y + 1.42, T.bendera - 0.03, 1.05, gerakKain); }
    if (hiasanDipakai("bintang")) { const a = atas(T.bendera - 0.2, T.bendera + 0.2); if (!hiasanDipakai("bendera")) taruh(modelTiangBendera(), 0, a.y - 0.08, T.bendera, 1.05); taruh(modelBintang(), 0, a.y + 2.4, T.bendera, 0.72); }
    if (hiasanDipakai("robot")) { let z = 0, y = 9; for (let q = T.bendera + 0.62; q <= T.topi[2] - 0.55; q += 0.08) { const a = max(atas(q - 0.3, q + 0.3).y, atas(q - 0.3, q + 0.3, 0.3).y, atas(q - 0.3, q + 0.3, -0.3).y); if (a > -8 && a < y - 0.02) { y = a; z = q; } } if (y < 9) taruh(modelRobot(), 0, y - 0.05, z, 0.27); } // duduk di bagian punggung yang paling rata, bukan di atas periskop
    if (hiasanDipakai("lentera")) { const z = T.bendera + 0.45, a = atas(z - 0.25, z + 0.25, -0.5); taruh(modelLentera(), -0.5, a.y - 0.08, z, 0.72).rotation.y = Math.PI; }
    if (hiasanDipakai("sirene")) { const z = T.bendera + 0.4, a = atas(z - 0.25, z + 0.25, 0.5); taruh(modelSirene(), 0.5, a.y - 0.06, z, 0.62); }
  }
  private kosongkan() {
    this.rangka.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); for (const x of [m.material].flat()) x.dispose(); } }); this.rangka.clear(); this.baling = []; this.gerak = []; this.pilot = undefined;
  }
  buang() { this.kosongkan(); this.lensa.material.dispose(); this.ekor.material.dispose(); }
  /** Hadiah jurnal lengkap. */
  emaskan() { this.emas = true; const m = this.cat as THREE.MeshStandardMaterial; m.emissive?.set(0x7a4c00); if ("roughness" in m) m.roughness = 0.16; }
  /** laju: kecepatan kapal, supaya baling-baling dan sirip ikut bergerak cepat. */
  putar(dt: number, laju: number) { const k = this.kain?.material as { fase?: { value: number } } | undefined; if (k?.fase) k.fase.value += dt * (5 + min(laju, 40) * 0.3); for (const b of this.baling) b.rotation.z += dt * (3 + laju * 1.4); this.kepak += dt * (1.9 + Math.min(laju, 40) * 0.14); for (const f of this.gerak) f(this.kepak); }
}
