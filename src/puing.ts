// Alat bikin bangkai kapal dan pesawat: lambung berlubang dengan gading-gading di dalamnya, bangunan, meriam, derek, keramik, dan sayap.
// Arah: z = depan, y = atas, x = samping. Satu bangkai = satu geometri dengan warna per titik.
import * as THREE from "three";
import { campur, tentakel, type V3, type Warna } from "./bentuk";

const { sin, cos, PI, abs, max, min, floor, hypot, imul } = Math, TAU = PI * 2;
const lerp = THREE.MathUtils.lerp, jepit = THREE.MathUtils.clamp;
/** Acak yang selalu sama untuk nomor yang sama, supaya bangkainya tidak berubah tiap dibuka. */
export const undi = (i: number) => { const v = sin(i * 127.1 + 311.7) * 43758.5453; return v - floor(v); };
const kisi = (x: number, y: number, z: number) => { let h = imul(x, 374761393) ^ imul(y, 668265263) ^ imul(z, 2147483629); h = imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; };
/** Derau halus tiga arah, -1 sampai 1. */
export function derau3(x: number, y: number, z: number) {
  const X = floor(x), Y = floor(y), Z = floor(z), h = (v: number) => v * v * (3 - 2 * v), a = h(x - X), b = h(y - Y), c = h(z - Z), g = (i: number, j: number, k: number) => kisi(X + i, Y + j, Z + k);
  return lerp(lerp(lerp(g(0, 0, 0), g(1, 0, 0), a), lerp(g(0, 1, 0), g(1, 1, 0), a), b), lerp(lerp(g(0, 0, 1), g(1, 0, 1), a), lerp(g(0, 1, 1), g(1, 1, 1), a), b), c) * 2 - 1;
}

// ---------- warna ----------
/** Besi tua: sisa cat, karat, dan kerak laut di sisi atas. */
export const besi = (cat = 0x52696c, sisa = 0.35, kerak = true) => (p: THREE.Vector3, n: THREE.Vector3) => {
  const a = derau3(p.x * 0.55, p.y * 0.55, p.z * 0.4), b = derau3(p.x * 1.7 + 9, p.y * 1.1, p.z * 1.7), h = derau3(p.x * 4.1, p.y * 4.1 + 3, p.z * 4.1), c = campur(0x35241f, 0x8a5138, a * 0.55 + b * 0.4 + h * 0.3 + 0.45);
  const s = b + a * 0.6 + h * 0.25 - 0.55 + sisa * 1.4; if (s > 0) c.lerp(new THREE.Color(cat), min(0.82, s * 2.2));
  if (kerak && n.y > 0.35) { const k = derau3(p.x * 0.9 + 40, 3, p.z * 0.9); c.lerp(campur(0x8d8765, k > 0.25 ? 0xc27a86 : 0x5f8a66, abs(k) * 1.6), min(0.72, (n.y - 0.35) * 1.4)); }
  return c;
};
export const kayu = (tua = 0x3b2a1e, muda = 0x8a6440) => (p: THREE.Vector3, n: THREE.Vector3) => {
  const c = campur(tua, muda, derau3(p.x * 2.5, p.y * 3.5, p.z * 0.5) * 0.55 + 0.45); if (n.y > 0.4) c.lerp(campur(0x7d8560, 0xa58f68, derau3(p.x, 7, p.z) + 0.4), 0.45); return c;
};
export const alumunium = (cat = 0x6f7f78) => (p: THREE.Vector3, n: THREE.Vector3) => { const b = derau3(p.x * 1.1, p.y * 1.1, p.z * 0.9), c = campur(cat, 0xb4beb8, b * 0.7 + 0.25); if (n.y > 0.3) c.lerp(campur(0x7b8a62, 0xc08e84, derau3(p.x * 1.4 + 5, 1, p.z * 1.4) + 0.3), 0.42); return c; };
export const GELAP = 0x0b1a20;

// ---------- kumpulan bagian ----------
interface Potong { p: Float32Array; n: Float32Array; c: Float32Array; i: ArrayLike<number>; keras: boolean }
export class Puing {
  /** Bagian tipis seperti kawat, pagar, dan serpihan tidak menghalangi kapal selam. */
  tipis = false;
  private isi: Potong[] = []; private kini = new THREE.Matrix4(); private nanti: ((b: Puing) => void)[] = [];
  /** Benda yang tergeletak di pasir, bukan di badan kapal: tidak ikut miring bersama bangkainya. y = 0 adalah permukaan pasir. */
  tanah(kerja: (b: Puing) => void) { this.nanti.push(kerja); return this; }
  /** Rebahkan bangkai di pasir lalu taruh benda-benda di sekitarnya. Hasilnya letak bangkai terhadap titik di pasir. */
  rebahkan(miring: number, tunduk: number, kubur: number) {
    const R = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(-tunduk, 0, miring)), v = new THREE.Vector3(), k = new THREE.Box3(); for (const { p } of this.isi) for (let i = 0; i < p.length; i += 3) k.expandByPoint(v.fromArray(p, i).applyMatrix4(R));
    const M = new THREE.Matrix4().makeTranslation(-(k.min.x + k.max.x) / 2, -k.min.y - kubur, -(k.min.z + k.max.z) / 2).multiply(R); this.kini.copy(M).invert(); const lama = this.tipis; this.tipis = true; for (const f of this.nanti) f(this); this.tipis = lama; this.nanti = []; this.kini.identity(); return M;
  }
  tambah(geo: THREE.BufferGeometry, warna: Warna, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], skala: V3 | number = 1, cermin = false) {
    const s = typeof skala === "number" ? new THREE.Vector3(skala, skala, skala) : new THREE.Vector3(...skala), m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), s); if (cermin) m.premultiply(new THREE.Matrix4().makeScale(-1, 1, 1));
    const N = new THREE.Matrix3().getNormalMatrix(m), dunia = this.kini, D = new THREE.Matrix3().getNormalMatrix(dunia), P = geo.attributes.position, M = geo.attributes.normal, J = P.count, p = new Float32Array(J * 3), n = new Float32Array(J * 3), c = new Float32Array(J * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), w = new THREE.Color();
    if (typeof warna === "number") w.set(warna);
    for (let i = 0; i < J; i++) {
      a.fromBufferAttribute(P, i).applyMatrix4(m); b.fromBufferAttribute(M, i).applyMatrix3(N).normalize();
      if (typeof warna !== "number") w.set(warna(a, b) as THREE.ColorRepresentation); w.toArray(c, i * 3); a.applyMatrix4(dunia).toArray(p, i * 3); b.applyMatrix3(D).normalize().toArray(n, i * 3);
    }
    let idx: ArrayLike<number> = geo.index ? geo.index.array : Uint32Array.from({ length: J }, (_, i) => i); if (cermin) { const q = Uint32Array.from(idx); for (let i = 0; i < q.length; i += 3) { const t = q[i + 1]; q[i + 1] = q[i + 2]; q[i + 2] = t; } idx = q; }
    this.isi.push({ p, n, c, i: idx, keras: !this.tipis }); return this;
  }
  pasang(geo: THREE.BufferGeometry, warna: Warna, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], skala: V3 | number = 1) { return this.tambah(geo, warna, pos, rot, skala).tambah(geo, warna, pos, rot, skala, true); }
  /** Kerjakan sekelompok bagian di tempat lain, misalnya haluan yang patah dan tergeletak miring. */
  di(pos: V3, rot: V3, kerja: (b: this) => void, skala = 1) { const lama = this.kini.clone(); this.kini.multiply(new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(skala, skala, skala))); kerja(this); this.kini = lama; return this; }
  jadi() {
    let v = 0, t = 0, keras = 0; this.isi.sort((a, b) => +b.keras - +a.keras); for (const k of this.isi) { v += k.p.length / 3; t += k.i.length; if (k.keras) keras += k.i.length; }
    const P = new Float32Array(v * 3), N = new Int8Array(v * 4), C = new Uint16Array(v * 4), I = v < 65536 ? new Uint16Array(t) : new Uint32Array(t); let a = 0, b = 0;
    for (const k of this.isi) {
      P.set(k.p, a * 3); const J = k.p.length / 3; for (let i = 0; i < J; i++) { for (let m = 0; m < 3; m++) { N[(a + i) * 4 + m] = Math.round(k.n[i * 3 + m] * 127); C[(a + i) * 4 + m] = Math.round(jepit(k.c[i * 3 + m], 0, 1) * 65535); } C[(a + i) * 4 + 3] = 65535; }
      for (let i = 0; i < k.i.length; i++) I[b + i] = k.i[i] + a; a += J; b += k.i.length;
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(P, 3)); g.setAttribute("normal", new THREE.BufferAttribute(N, 4, true)); g.setAttribute("color", new THREE.BufferAttribute(C, 4, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); g.userData.keras = keras; return g;
  }
}

// ---------- permukaan ----------
/** Lembaran lengkung dari rumus. bolong: bagian yang sudah hilang dimakan waktu. kocok: titik kisinya digeser acak supaya tepi sobekannya bergerigi, tidak kotak-kotak. */
export function lembar(f: (u: number, v: number) => V3, nu: number, nv: number, bolong?: (p: V3, u: number, v: number) => boolean, kocok = 0) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3), uv = new Float32Array((nu + 1) * (nv + 1) * 2), idx: number[] = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const k = i * (nv + 1) + j, d = i && j && i < nu && j < nv && kocok, u = (i + (d ? (undi(k * 1.7 + 3) - 0.5) * 2 * kocok : 0)) / nu, v = (j + (d ? (undi(k * 2.3 + 8) - 0.5) * 2 * kocok : 0)) / nv; uv[k * 2] = u; uv[k * 2 + 1] = v; pos.set(f(u, v), k * 3); }
  const ada = (a: number, b: number, c: number) => { if (bolong) { const t = [0, 1, 2].map((k) => (pos[a * 3 + k] + pos[b * 3 + k] + pos[c * 3 + k]) / 3) as V3; if (bolong(t, (uv[a * 2] + uv[b * 2] + uv[c * 2]) / 3, (uv[a * 2 + 1] + uv[b * 2 + 1] + uv[c * 2 + 1]) / 3)) return; } idx.push(a, b, c); };
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + 1, c = a + nv + 1, d = c + 1; if ((i + j) % 2 && kocok) { ada(a, b, d); ada(a, d, c); } else { ada(a, b, c); ada(b, d, c); } }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return rapikan(g);
}
/** Buang titik yang tidak dipakai lagi setelah dilubangi. */
function rapikan(g: THREE.BufferGeometry) {
  const ix = g.index!.array, p = g.attributes.position, n = g.attributes.normal, ke = new Int32Array(p.count).fill(-1), P: number[] = [], N: number[] = [], I: number[] = []; let k = 0;
  for (let i = 0; i < ix.length; i++) { const v = ix[i]; if (ke[v] < 0) { ke[v] = k++; P.push(p.getX(v), p.getY(v), p.getZ(v)); N.push(n.getX(v), n.getY(v), n.getZ(v)); } I.push(ke[v]); }
  const h = new THREE.BufferGeometry(); h.setAttribute("position", new THREE.Float32BufferAttribute(P, 3)); h.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3)); h.setIndex(I); return h;
}
/** Balok yang bisa menyempit ke atas. s = pembagian sisi. */
export function balok(w: number, t: number, d: number, w1 = w, d1 = d, geser = 0, s = 3) {
  const g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5; p.setXYZ(i, p.getX(i) * lerp(w, w1, v), v * t, p.getZ(i) * lerp(d, d1, v) + geser * v); }
  g.computeVertexNormals(); return g;
}
export const pipa = (r: number, t: number, r1 = r, sisi = 10, buka = false) => new THREE.CylinderGeometry(r1, r, t, sisi, buka ? 3 : 1, buka).translate(0, t / 2, 0);
/** Batang dari a ke b. */
export function batang(b: Puing, a: V3, c: V3, r: number, warna: Warna, r1 = r, sisi = 7) {
  const A = new THREE.Vector3(...a), C = new THREE.Vector3(...c), d = C.clone().sub(A), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  const lama = b.tipis; b.tipis ||= r < 0.15; b.tambah(new THREE.CylinderGeometry(r1, r, l, sisi, max(1, Math.round(l / 1.4))).translate(0, l / 2, 0), warna, a, [e.x, e.y, e.z]); b.tipis = lama; return b;
}

// ---------- lambung ----------
export interface Badan { P: number; L: number; T: number; /** geladak menanjak di haluan dan buritan */ depan?: number; belakang?: number; /** panjang bagian yang meruncing, 0 sampai 1 */ runcing?: number; susut?: number; /** lebar buritan, 0 lancip sampai 1 rata */ buritan?: number; /** 1.2 tajam sampai 5 seperti kotak */ perut?: number; /** haluan condong ke depan */ condong?: number; /** haluan rata seperti kapal pendarat */ rata?: number }
/** u: 0 buritan sampai 1 haluan. t: 0 lunas sampai 1 geladak. s: -1 kiri, 1 kanan. */
export function titikBadan(b: Badan, u: number, t: number, s: number): V3 {
  const rc = b.runcing ?? 0.35, ss = b.susut ?? 0.25, h = u > 1 - rc ? (1 - u) / rc : 1, k = u < ss ? u / ss : 1, br = b.buritan ?? 0.35;
  const w = (b.L / 2) * max(b.rata ?? 0, sin((min(1, h) * PI) / 2) ** 0.85) * (br + (1 - br) * sin((k * PI) / 2) ** 0.8);
  const naik = b.T + (b.depan ?? 0) * max(0, (u - 0.55) / 0.45) ** 2 + (b.belakang ?? 0) * max(0, (0.35 - u) / 0.35) ** 2, lunas = (u > 0.9 ? ((u - 0.9) / 0.1) ** 2 * b.T * 0.22 : 0) + (u < 0.14 ? ((0.14 - u) / 0.14) ** 1.6 * b.T * 0.42 : 0);
  const q = lerp(1.25, b.perut ?? 3.4, min(1, h * 1.25) * min(1, 0.35 + k * 0.75)), v = t ** 1.7, x = w * (1 - max(0, 1 - v) ** q) ** (1 / q);
  return [s * x, lerp(lunas, naik, v), (u - 0.5) * b.P + (b.condong ?? 0.05) * b.P * v * max(0, (u - 0.8) / 0.2)];
}
export type Lubang = (p: V3, u: number, v: number) => boolean;
export function lambung(b: Badan, bolong?: Lubang, u0 = 0, u1 = 1, rapat = 2.6, nv = 26) {
  return lembar((u, v) => { const q = v * 2 - 1; return titikBadan(b, lerp(u0, u1, u), abs(q), Math.sign(q) || 1); }, max(8, Math.round(b.P * (u1 - u0) * rapat)), nv, bolong && ((p, u, v) => bolong(p, lerp(u0, u1, u), abs(v * 2 - 1))), 0.3);
}
/** Papan geladak di ketinggian t. */
export function geladak(b: Badan, bolong?: Lubang, u0 = 0, u1 = 1, t = 0.97, rapat = 1.7, nv = 12) {
  return lembar((u, v) => { const p = titikBadan(b, lerp(u0, u1, u), t, 1), q = v * 2 - 1; return [p[0] * q * 0.985, p[1] + (1 - q * q) * b.L * 0.012, p[2]]; }, max(6, Math.round(b.P * (u1 - u0) * rapat)), nv, bolong && ((p, u, v) => bolong(p, lerp(u0, u1, u), v)), 0.3);
}
/** Rusuk kapal, terlihat dari lubang dan tempat papannya sudah lepas. */
export function gading(k: Puing, b: Badan, n: number, r: number, warna: Warna, u0 = 0.04, u1 = 0.95, sampai: (u: number, s: number) => number = () => 1) {
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) {
    const u = lerp(u0, u1, i / n), h = sampai(u, s); if (h < 0.12) continue; const ttk: V3[] = []; for (let j = 0; j <= 6; j++) { const p = titikBadan(b, u, max(0.02, (j / 6) * h), s); ttk.push([p[0] * 0.955, p[1] + 0.03, p[2]]); }
    k.tambah(tentakel(ttk, r, r * 0.8, 9, 4), warna);
  }
}
/** Lubang berbentuk tidak rata di satu titik (z, y), misalnya bekas torpedo. sisi: -1, 1, atau 0 untuk dua-duanya. */
export const ledakan = (z: number, y: number, a: number, t: number, sisi = 0): Lubang => (p) => (!sisi || p[0] * sisi > 0) && hypot((p[2] - z) / a, (p[1] - y) / t) < 1 + derau3(p[2] * 0.9, p[1] * 1.1, p[0]) * 0.5;
export const lapuk = (benih: number, kadar: number, rapat = 0.45): Lubang => (p) => derau3(p[2] * rapat + benih, p[1] * rapat * 1.5, p[0] * rapat * 0.7 + benih) > kadar;
export const gabung = (...d: Lubang[]): Lubang => (p, u, v) => d.some((f) => f(p, u, v));
/** Tepi patahan yang bergerigi di awal dan akhir potongan. */
export const patah = (u0: number, u1: number, dalam = 0.03): Lubang => (p, u) => { const g = (derau3(p[1] * 1.3, p[0] * 1.1, 5) * 0.5 + 0.5) * dalam; return (u0 > 0.01 && u < u0 + g) || (u1 < 0.99 && u > u1 - g); };

// ---------- perlengkapan kapal besi ----------
export function jendela(b: Puing, x: number, y: number, z0: number, z1: number, n: number, r = 0.1) { const c = new THREE.CylinderGeometry(r, r, 0.05, 9).rotateZ(PI / 2), t = new THREE.TorusGeometry(r * 1.25, r * 0.28, 4, 10).rotateY(PI / 2); for (let i = 0; i < n; i++) { const z = n > 1 ? lerp(z0, z1, i / (n - 1)) : z0; b.pasang(c, GELAP, [x, y, z]).pasang(t, 0x9a8a5c, [x, y, z]); } }
/** Bangunan geladak dengan jendela di sekelilingnya. */
export function bangunan(b: Puing, w: number, t: number, d: number, pos: V3, warna: Warna, kaca = true, geser = 0, sempit = 0.94) {
  b.tambah(balok(w, t, d, w * sempit, d * sempit, geser, 4), warna, pos).tambah(balok(w * sempit + 0.22, 0.08, d * sempit + 0.22, undefined, undefined, 0, 3), warna, [pos[0], pos[1] + t, pos[2] + geser]);
  if (kaca) { const n = max(2, Math.round(d / 0.62)), m = max(2, Math.round(w / 0.55)); jendela(b, w * 0.49, pos[1] + t * 0.62, pos[2] - d * 0.38, pos[2] + d * 0.38, n, min(0.13, t * 0.16)); const k = balok(0.26, min(0.3, t * 0.3), 0.06, undefined, undefined, 0, 1); for (let i = 0; i < m; i++) for (const s of [-1, 1]) b.tambah(k, GELAP, [pos[0] + lerp(-0.4, 0.4, i / (m - 1)) * w, pos[1] + t * 0.5, pos[2] + s * d * 0.488 + geser * 0.5]); }
}
export function cerobong(b: Puing, r: number, t: number, pos: V3, warna: Warna, rebah = 0.06, pipih = 1.5) {
  b.tambah(pipa(r, t, r * 0.94, 20, true), warna, pos, [-rebah, 0, 0], [1, 1, pipih]).tambah(new THREE.TorusGeometry(r * 0.96, r * 0.09, 6, 22).rotateX(PI / 2).scale(1, 1, pipih), warna, [pos[0], pos[1] + t * 0.98, pos[2] - rebah * t]).tambah(new THREE.TorusGeometry(r * 1.0, r * 0.06, 6, 22).rotateX(PI / 2).scale(1, 1, pipih), warna, [pos[0], pos[1] + t * 0.72, pos[2] - rebah * t * 0.72]);
  b.tambah(new THREE.CircleGeometry(r * 0.9, 18).rotateX(-PI / 2).scale(1, 1, pipih), GELAP, [pos[0], pos[1] + t * 0.6, pos[2] - rebah * t * 0.6]);
}
export function tiang(b: Puing, t: number, pos: V3, warna: Warna, r = 0.09, palang: number[] = [0.7]) { const [x, y, z] = pos; batang(b, pos, [x, y + t, z - t * 0.04], r, warna, r * 0.55); for (const k of palang) batang(b, [x - t * 0.14, y + t * k, z - t * 0.04 * k], [x + t * 0.14, y + t * k, z - t * 0.04 * k], r * 0.5, warna); }
export function kakiTiga(b: Puing, t: number, pos: V3, warna: Warna) { const [x, y, z] = pos; batang(b, pos, [x, y + t, z], 0.12, warna, 0.09); for (const s of [-1, 1]) batang(b, [x + s * 0.9, y, z - 1.1], [x, y + t * 0.8, z], 0.09, warna); b.tambah(balok(0.9, 0.42, 0.8, 1.05, 0.95, 0, 2), warna, [x, y + t * 0.78, z]).tambah(balok(1.1, 0.06, 1, undefined, undefined, 0, 1), warna, [x, y + t * 0.78 + 0.42, z]); }
/** Menara meriam. arah 1 = menghadap haluan. */
export function menara(b: Puing, pos: V3, laras: number, s: number, warna: Warna, arah = 1, putar = 0, dongak = 0.12) {
  b.tambah(pipa(s * 0.82, 0.5 * s, s * 0.82, 18), warna, [pos[0], pos[1] - 0.12 * s, pos[2]]);
  b.di([pos[0], pos[1] + 0.36 * s, pos[2]], [0, (arah > 0 ? 0 : PI) + putar, 0], (k) => {
    k.tambah(balok(s * 1.75, s * 0.78, s * 2.1, s * 1.5, s * 1.55, -s * 0.18, 4), warna).tambah(balok(s * 1.4, s * 0.07, s * 1.4, undefined, undefined, 0, 1), warna, [0, s * 0.78, -s * 0.18]).pasang(balok(s * 0.2, s * 0.2, s * 0.34, undefined, undefined, 0, 1), GELAP, [s * 0.82, s * 0.44, s * 0.3]);
    for (let i = 0; i < laras; i++) { const x = laras > 1 ? lerp(-0.46, 0.46, i / (laras - 1)) * s : 0, l = s * 2.5, y = s * 0.42, z = s * 0.95; batang(k, [x, y, z - 0.3 * s], [x, y + sin(dongak) * l, z + cos(dongak) * l], s * 0.13, warna, s * 0.085, 9); k.tambah(pipa(s * 0.17, s * 0.42, s * 0.15, 9), warna, [x, y - 0.02, z - 0.1 * s], [PI / 2 - dongak, 0, 0]).tambah(new THREE.CircleGeometry(s * 0.06, 8), GELAP, [x, y + sin(dongak) * l * 1.002, z + cos(dongak) * l * 1.002]); }
  });
}
/** Meriam kecil dengan perisai. */
export function meriamKecil(b: Puing, pos: V3, s: number, warna: Warna, hadap = 0) {
  b.di(pos, [0, hadap, 0], (k) => { k.tambah(pipa(s * 0.36, s * 0.55, s * 0.22, 10), warna).tambah(lembar((u, v) => { const a = lerp(-1.1, 1.1, u); return [sin(a) * s * 0.62, s * (0.3 + v * 0.9), cos(a) * s * 0.5]; }, 8, 3), warna); batang(k, [0, s * 0.72, -s * 0.4], [0, s * 0.98, s * 1.9], s * 0.1, warna, s * 0.06); k.tambah(balok(s * 0.3, s * 0.34, s * 0.7, undefined, undefined, 0, 1), warna, [0, s * 0.54, -s * 0.2]); });
}
/** Baling-baling di buritan. */
export function baling(b: Puing, pos: V3, r: number, daun = 3, warna: Warna = 0x8d7434) {
  b.tambah(new THREE.SphereGeometry(r * 0.2, 12, 8), warna, pos, [0, 0, 0], [1, 1, 1.6]); batang(b, pos, [pos[0] * 0.75, pos[1] + r * 0.12, pos[2] + r * 3], r * 0.1, warna);
  for (let i = 0; i < daun; i++) b.di(pos, [0, 0, (i / daun) * TAU + 0.3], (k) => k.tambah(lembar((u, v) => { const w = sin(PI * (0.12 + u * 0.8)) * 0.36 * r, q = (v - 0.5) * 2 * w, t = 0.95 - u * 0.5; return [q * cos(t), r * (0.14 + u * 0.86), q * sin(t)]; }, 6, 4), warna));
}
export const kemudi = (b: Puing, pos: V3, t: number, d: number, warna: Warna) => { b.tambah(balok(0.12, t, d, 0.12, d * 0.8, 0, 3), warna, pos); };
export function jangkar(b: Puing, pos: V3, s: number, rot: V3 = [0, 0, 0], warna: Warna = 0x6e4630) { b.di(pos, rot, (k) => { batang(k, [0, 0, 0], [0, s * 1.6, 0], s * 0.09, warna); batang(k, [-s * 0.5, s * 1.35, 0], [s * 0.5, s * 1.35, 0], s * 0.07, warna); k.tambah(new THREE.TorusGeometry(s * 0.2, s * 0.05, 6, 12), warna, [0, s * 1.78, 0]).tambah(tentakel([[-s * 0.72, s * 0.5, 0], [-s * 0.45, s * 0.08, 0], [0, 0, 0], [s * 0.45, s * 0.08, 0], [s * 0.72, s * 0.5, 0]], s * 0.07, s * 0.07, 14, 6), warna); for (const q of [-1, 1]) k.tambah(balok(s * 0.3, s * 0.34, s * 0.08, 0.02, 0.02, 0, 1), warna, [q * s * 0.7, s * 0.4, 0]); }); }
/** Tiang derek kapal barang dengan lengan yang terkulai. */
export function derek(b: Puing, pos: V3, t: number, warna: Warna, arah = 1, jatuh = 0.5) {
  const [x, y, z] = pos; tiang(b, t, pos, warna, 0.16, [0.82]); for (const s of [-1, 1]) { const l = t * 0.85; batang(b, [x + s * 0.35, y + 0.5, z + arah * 0.3], [x + s * (0.6 + jatuh), y + 0.5 + l * (0.75 - jatuh), z + arah * l * (0.55 + jatuh * 0.4)], 0.09, warna, 0.06); batang(b, [x + s * t * 0.12, y + t * 0.82, z], [x + s * (0.6 + jatuh), y + 0.5 + l * (0.75 - jatuh), z + arah * l * (0.55 + jatuh * 0.4)], 0.025, 0x4a4234, 0.025, 4); } b.tambah(balok(1.3, 0.7, 0.9, 1.1, 0.8, 0, 2), warna, [x, y, z]);
}
/** Pagar yang sebagian sudah patah, mengikuti tepi geladak. */
export function pagar(k: Puing, b: Badan, u0: number, u1: number, t: number, warna: Warna, benih = 1) {
  const n = Math.round((b.P * (u1 - u0)) / 1.1); for (const s of [-1, 1]) { let lama: V3 | null = null; for (let i = 0; i <= n; i++) { const p = titikBadan(b, lerp(u0, u1, i / n), 1, s); if (undi(i * 3.7 + s * 11 + benih) < 0.24) { lama = null; continue; } const a: V3 = [p[0] * 0.98, p[1] + t, p[2]]; batang(k, [a[0], p[1], a[2]], a, 0.028, warna, 0.028, 4); if (lama) { batang(k, lama, a, 0.022, warna, 0.022, 4); batang(k, [lama[0], lama[1] - t * 0.5, lama[2]], [a[0], a[1] - t * 0.5, a[2]], 0.018, warna, 0.018, 4); } lama = a; } }
}
/** Bibir ruang muat. */
export function palka(b: Puing, w: number, d: number, pos: V3, warna: Warna, tutup = 0) {
  const t = 0.32, [x, y, z] = pos; for (const s of [-1, 1]) b.tambah(balok(0.1, t, d, undefined, undefined, 0, 2), warna, [x + (s * w) / 2, y, z]).tambah(balok(w + 0.1, t, 0.1, undefined, undefined, 0, 2), warna, [x, y, z + (s * d) / 2]);
  for (let i = 0; i < tutup; i++) b.tambah(balok(w, 0.07, d * 0.16, undefined, undefined, 0, 2), warna, [x + undi(i + z) * 0.3, y + t, z - d / 2 + (i + 0.5) * d * 0.18], [0, undi(i) * 0.2, 0]);
}
export function sekoci(b: Puing, pos: V3, l: number, rot: V3, warna: Warna) { b.di(pos, rot, (k) => { k.tambah(lambung({ P: l, L: l * 0.34, T: l * 0.18, depan: l * 0.05, belakang: l * 0.05, runcing: 0.45, susut: 0.4, buritan: 0.15, perut: 2.2 }, undefined, 0, 1, 5, 10), warna); for (let i = -1; i < 2; i++) k.tambah(balok(l * 0.3, 0.05, l * 0.07, undefined, undefined, 0, 1), warna, [0, l * 0.14, i * l * 0.2]); }); }
/** Serpihan pelat dan pipa di sekitar bangkai. */
export function serpihan(b: Puing, n: number, rx: number, rz: number, warna: Warna, benih: number, y = 0.05) {
  b.tanah((b) => { for (let i = 0; i < n; i++) { const a = undi(i * 5 + benih) * TAU, r = 0.75 + undi(i * 5 + benih + 1) * 0.5, x = cos(a) * rx * r, z = sin(a) * rz * r, s = 0.4 + undi(i * 5 + benih + 2) * 1.1; if (i % 3) b.tambah(lembar((u, v) => [(u - 0.5) * s * 1.6, sin(u * 3) * s * 0.14, (v - 0.5) * s], 4, 3, (p) => derau3(p[0] * 2 + i, 0, p[2] * 2) > 0.35), warna, [x, y + s * 0.12, z], [undi(i) * 0.8 - 0.4, a * 3, undi(i + 50) * 0.7 - 0.3]); else batang(b, [x, y, z], [x + cos(a * 7) * s * 1.8, y + undi(i) * s * 0.7, z + sin(a * 7) * s * 1.8], 0.07, warna); } });
}

// ---------- muatan ----------
const putar = (t: number[][], n: number) => new THREE.LatheGeometry(t.map(([x, y]) => new THREE.Vector2(x, y)), n);
export const BENDA = {
  mangkuk: () => putar([[0.1, 0], [0.13, 0.04], [0.3, 0.16], [0.36, 0.28], [0.33, 0.28], [0.25, 0.16], [0, 0.07]], 11), piring: () => putar([[0.14, 0], [0.3, 0.05], [0.44, 0.11], [0.42, 0.13], [0.28, 0.08], [0, 0.05]], 12),
  guci: () => putar([[0.0, 0], [0.24, 0], [0.4, 0.22], [0.46, 0.52], [0.36, 0.82], [0.2, 0.94], [0.21, 1.04], [0.26, 1.08], [0.19, 1.08], [0.15, 0.95], [0, 0.6]], 13), vas: () => putar([[0, 0], [0.13, 0], [0.2, 0.2], [0.16, 0.42], [0.07, 0.56], [0.12, 0.7], [0.08, 0.7], [0, 0.5]], 10), kuali: () => putar([[0, 0], [0.3, 0.05], [0.5, 0.24], [0.56, 0.42], [0.61, 0.44], [0.52, 0.42], [0.42, 0.22], [0, 0.1]], 13),
};
/** Tumpukan mangkuk atau piring, seperti waktu dikemas. */
export function tumpuk(b: Puing, pos: V3, geo: THREE.BufferGeometry, n: number, jarak: number, warna: Warna, rot: V3 = [0, 0, 0], s = 1) { b.di(pos, rot, (k) => { for (let i = 0; i < n; i++) k.tambah(geo, warna, [undi(i + pos[0]) * 0.03, i * jarak * s, undi(i + 9 + pos[2]) * 0.03], [0, i, 0], s); }); }
/** Gunungan muatan di dalam lambung. */
export function gunungan(b: Puing, n: number, rx: number, rz: number, t: number, buat: (i: number, pos: V3, rot: V3) => void, benih = 0) { for (let i = 0; i < n; i++) { const a = i * 2.39996, r = Math.sqrt((i + 0.4) / n), x = cos(a) * r * rx, z = sin(a) * r * rz; buat(i, [x, t * (1 - r * r) + undi(i + benih) * 0.12, z], [(undi(i * 2 + benih) - 0.5) * 0.9, a, (undi(i * 3 + benih) - 0.5) * 0.9]); } void b; }
export function meriamTua(b: Puing, pos: V3, s: number, rot: V3) { b.tambah(putar([[0, -0.1], [0.1, -0.08], [0.06, 0], [0.24, 0.04], [0.25, 0.2], [0.22, 0.24], [0.21, 0.9], [0.23, 0.94], [0.18, 1], [0.15, 1.9], [0.2, 2], [0.19, 2.08], [0.09, 2.08], [0.09, 1.8]], 14), besi(0x3f4a46, 0.1), pos, rot, s); }

// ---------- pesawat ----------
/** Sayap dari pangkal ke ujung kanan, irisannya seperti tetes air. */
export function sayap(bentang: number, pangkal: number, ujung: number, tebal: number, sapu: number, naik: number, bolong?: Lubang, nu = 22, nv = 22) {
  return lembar((u, v) => { const c = lerp(pangkal, ujung, u) * (u > 0.88 ? Math.sqrt(max(0.02, 1 - ((u - 0.88) / 0.12) ** 2)) : 1), a = v * TAU, k = (1 + cos(a)) / 2, t = tebal * lerp(1, 0.45, u) * c * sin(a) * (0.35 + 0.65 * Math.sqrt(k)) * (k < 0.05 ? k * 20 : 1); return [u * bentang, naik * u + t * 0.5, sapu * u + (k - 0.62) * c]; }, nu, nv, bolong, bolong ? 0.28 : 0);
}
/** Mesin bintang dengan penutup dan baling-baling yang bengkok. */
export function mesinBintang(b: Puing, pos: V3, r: number, l: number, warna: Warna, daun = 3, tekuk = 0.5) {
  b.di(pos, [0, 0, 0], (k) => {
    k.tambah(lembar((u, v) => { const a = v * TAU, q = r * (0.86 + sin(min(1, u * 1.25) * PI * 0.62) * 0.16); return [cos(a) * q, sin(a) * q, l * (0.5 - u)]; }, 10, 26, lapuk(r * 7, 0.6, 1.1)), warna).tambah(new THREE.TorusGeometry(r * 0.88, r * 0.07, 7, 26), warna, [0, 0, l * 0.5]).tambah(new THREE.CircleGeometry(r * 0.84, 22), GELAP, [0, 0, l * 0.12]).tambah(new THREE.SphereGeometry(r * 0.3, 14, 9), 0x6d7472, [0, 0, l * 0.32]);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; batang(k, [cos(a) * r * 0.2, sin(a) * r * 0.2, l * 0.28], [cos(a) * r * 0.78, sin(a) * r * 0.78, l * 0.28], r * 0.12, 0x59605e, r * 0.12, 7); }
    if (daun) { k.tambah(new THREE.SphereGeometry(r * 0.16, 10, 7), 0x7a7f78, [0, 0, l * 0.66], [0, 0, 0], [1, 1, 1.5]); for (let i = 0; i < daun; i++) k.di([0, 0, l * 0.62], [0, 0, (i / daun) * TAU + 0.5], (m) => m.tambah(lembar((u, v) => { const w = r * 0.2 * sin(PI * (0.2 + u * 0.68)), q = (v - 0.5) * 2 * w, t = 1 - u * 0.6; return [q * cos(t), r * (0.1 + u * 1.75), q * sin(t) - (u > 0.4 ? (u - 0.4) ** 2 * r * tekuk * 4 : 0)]; }, 9, 4), 0x4c5250)); }
  });
}
/** Badan bulat pesawat: irisan [z, lebar, tinggi, geser y] dari depan ke belakang. */
export function badanPesawat(d: number[][], bolong?: Lubang, nu = 46, nv = 26) {
  const L = (k: number) => new THREE.CatmullRomCurve3(d.map((r, i) => new THREE.Vector3(i, r[k] ?? 0, 0)), false, "catmullrom", 0.4), [z, w, t, y] = [0, 1, 2, 3].map(L), iris = Array.from({ length: nu + 1 }, (_, i) => [z, w, t, y].map((q) => q.getPoint(i / nu).y));
  return lembar((u, v) => { const [a, b, c, e] = iris[Math.round(u * nu)], q = v * TAU; return [cos(q) * max(0.01, b), e + sin(q) * max(0.01, c), a]; }, nu, nv, bolong, 0);
}
export function rusukPesawat(b: Puing, d: number[][], n: number, warna: Warna) { for (let i = 0; i <= n; i++) { const u = (i / n) * (d.length - 1), a = min(d.length - 2, floor(u)), k = u - a, r = d[a].map((v, j) => lerp(v, d[a + 1][j] ?? 0, k)); if (r[1] < 0.12) continue; b.tambah(new THREE.TorusGeometry(1, 0.035, 4, 22), warna, [0, r[3] ?? 0, r[0]], [0, 0, 0], [r[1] * 0.96, r[2] * 0.96, 1]); } }
