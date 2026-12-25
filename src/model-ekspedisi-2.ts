// Benda-benda untuk ekspedisi Penjelajah Malam, Pemburu Misteri, Tim Siaga, Harta Nenek, dan panggilan radio.
import * as THREE from "three";
import { Bentuk, bahan, bola, campur, loft, tentakel, type V3, type Warna } from "./bentuk";
import { bentukBatu, spritePendar } from "./model";
import { kepul } from "./model-ekspedisi";

const { sin, cos, PI, abs, max, hypot } = Math, TAU = PI * 2;
const kotak = (x: number, y: number, z: number, s = 2) => new THREE.BoxGeometry(x, y, z, s, s, s), silinder = (r: number, t: number, r1 = r, s = 18) => new THREE.CylinderGeometry(r1, r, t, s), cincin = (R: number, r: number, a = 10, b = 32) => new THREE.TorusGeometry(R, r, a, b);
const jala = (b: Bentuk, o: { kasar?: number; kilap?: number } = {}) => new THREE.Mesh(b.jadi(), bahan({ kasar: 0.3, kilap: 0.5, ...o }));
const besi = 0x3a5560, kuning: Warna = (_, n) => campur(0xe09a1c, 0xffd05a, n.y * 0.4 + 0.55), gelap = 0x1d2b33;

// ---------- Kiko si robot ----------
/** Badan kuning, roda rantai, leher, dan kepala berlayar dengan dua mata. */
export function modelRobot(mata: number = 0x7ff0dc) {
  const b = new Bentuk().tambah(kotak(1.5, 0.95, 1.7, 4), kuning, [0, 0.95, 0]).tambah(kotak(1.54, 0.16, 1.74, 1), 0x1f9e86, [0, 0.82, 0]).tambah(silinder(0.2, 0.42), besi, [0, 1.6, 0.1]).tambah(kotak(1.5, 0.92, 0.86, 4), kuning, [0, 2.14, 0.15]).tambah(kotak(1.28, 0.68, 0.12, 2), gelap, [0, 2.14, 0.58]);
  for (const s of [-1, 1]) {
    b.tambah(loft([[1.15, 0.12, 0.2], [0.9, 0.24, 0.42], [-0.9, 0.24, 0.42], [-1.15, 0.12, 0.2]], 22, 12), (p) => (sin(p.z * 15) > 0.2 ? 0x2a343a : 0x55646c), [s * 0.95, 0.45, 0]); for (const z of [-0.7, 0, 0.7]) b.tambah(silinder(0.24, 0.12), 0xffc53d, [s * 1.2, 0.45, z], [0, 0, PI / 2]);
    b.tambah(bola(0.21, 0.25, 0.1, 18), mata, [s * 0.32, 2.16, 0.64]).tambah(bola(0.07, 0.08, 0.05, 10), 0xffffff, [s * 0.32 + 0.07, 2.25, 0.73]).tambah(silinder(0.14, 0.2), 0xe8553f, [s * 0.84, 2.14, 0.15], [0, 0, PI / 2]);
    b.tambah(tentakel([[s * 0.75, 1.15, 0.4], [s * 1.25, 1.1, 0.8], [s * 1.1, 1.05, 1.35]], 0.09, 0.07, 18, 9), besi).tambah(cincin(0.15, 0.05, 8, 18), 0xe8553f, [s * 1.07, 1.05, 1.5], [0, PI / 2, 0]);
  }
  return b.tambah(silinder(0.035, 0.7, 0.03, 8), besi, [0.42, 2.9, 0.05]).tambah(bola(0.11, 0.11, 0.11, 14), 0xe8553f, [0.42, 3.3, 0.05]).tambah(bola(0.28, 0.12, 0.05, 14), 0xffe9a8, [0, 1.06, 0.86]).jadi();
}
export interface Robot { g: THREE.Group; badan: THREE.Mesh; mata: THREE.Sprite[]; warna: (w: number, k?: number) => void }
/** Robot dengan mata yang bisa berganti warna. k = terang matanya. */
export function robot(): Robot {
  const g = new THREE.Group(), badan = new THREE.Mesh(modelRobot(0xf2fff8), bahan({ kasar: 0.2, kilap: 0.7 })), mata = [-1, 1].map((s) => { const m = spritePendar(0xffd23f, 1.9); m.position.set(s * 0.32, 2.16, 0.86); g.add(m); return m; }); g.add(badan);
  return { g, badan, mata, warna: (w, k = 1) => { for (const m of mata) { m.material.color.set(w); m.material.opacity = k; m.visible = k > 0.02; } } };
}
/** Jejak roda rantai, baut, dan batu yang tergores cat. */
export function jejakRobot(i: number) {
  const b = new Bentuk();
  if (i === 0) for (const s of [-1, 1]) for (let k = 0; k < 26; k++) { const z = -4 + k * 0.32, x = s * 0.8 + sin(z * 0.5) * 0.5; b.tambah(kotak(0.52, 0.07, 0.15, 1), 0x6a5334, [x, 0.07, z], [0, cos(z * 0.5) * 0.25, 0]).tambah(kotak(0.52, 0.09, 0.08, 1), 0xf2dcae, [x, 0.08, z + 0.13], [0, cos(z * 0.5) * 0.25, 0]); }
  else if (i === 1) b.tambah(silinder(0.34, 0.2, 0.34, 6), 0xc9d2d6, [0, 0.62, 0], [0.3, 0, 1.2]).tambah(silinder(0.17, 1, 0.17, 16), (p) => (sin(p.y * 44) > 0 ? 0xe6edf0 : 0x8b979d), [-0.52, 0.44, 0.05], [0.3, 0, 1.2]).tambah(cincin(0.2, 0.09, 8, 6), 0xd9a02a, [0.7, 0.14, 0.7], [PI / 2, 0, 0]);
  else { b.tambah(bentukBatu(), (_, n) => campur(0x4e5a60, 0x9aa49c, n.y * 0.4 + 0.5), [0, 0.7, 0], [0, 0.6, 0], 1.7); for (let k = 0; k < 4; k++) b.tambah(bola(0.75 - k * 0.1, 0.05, 0.12, 14), 0xffc53d, [0.1, 1 + k * 0.32, 1.72 - k * 0.16], [0.35, 0, 0.25 + k * 0.06]); }
  return jala(b, { kasar: 0.5 });
}
/** Gumpalan kabut pasir. Tiap gumpalan bergerak sendiri lewat userData.p. */
export function kabutPasir(n: number, R: number, warna = 0x9a8f74) {
  const g = new THREE.Group(); for (let k = 0; k < n; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kepul(), color: warna, transparent: true, opacity: 0.5, depthWrite: false })), a = k * 2.4, r = Math.sqrt((k + 0.5) / n) * R; s.position.set(cos(a) * r, 1.5 + (k % 5) * 1.3, sin(a) * r); s.scale.setScalar(7 + (k % 4) * 2); s.userData.p = k; g.add(s); } return g;
}
/** Tali lurus antara dua titik, diperbarui tiap bingkai dengan rentang(). */
export const tali = (warna = 0xffd98a) => jala(new Bentuk().tambah(silinder(0.07, 1, 0.07, 8).translate(0, 0.5, 0), warna));
export function rentang(o: THREE.Object3D, a: THREE.Vector3, b: THREE.Vector3) { const d = b.clone().sub(a), l = d.length(); o.position.copy(a); o.scale.y = l; o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }

// ---------- gunung api ----------
/** Kerucut dengan kawah di puncaknya. R jari-jari kaki, T tinggi. */
export function modelGunung(R = 24, T = 19) {
  const g = new THREE.CylinderGeometry(1, 1, 1, 90, 44, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) {
    const a = Math.atan2(p.getZ(i), p.getX(i)), v = p.getY(i) + 0.5, u = v > 0.86 ? 1 : v / 0.86, lebar = v > 0.86 ? 0.19 * (1 - (v - 0.86) * 5) : 0.19 + 0.81 * (1 - u) ** 1.7, alur = 1 + sin(a * 9 + sin(a * 4) * 2) * 0.045 * (1 - u * 0.5) + sin(a * 23) * 0.015; p.setXYZ(i, cos(a) * lebar * R * alur, (v > 0.86 ? 1 - (v - 0.86) * 1.5 : u + sin(a * 5) * 0.02 * u) * T - 1.5, sin(a) * lebar * R * alur);
  } g.computeVertexNormals();
  const lelehan = (q: THREE.Vector3) => { const a = Math.atan2(q.z, q.x), r = hypot(q.x, q.z) / R; return sin(a * 5 + sin(r * 11) * 0.7) ** 14 * max(0, 1 - r * 1.15) + max(0, 0.17 - r) * 7; };
  return new Bentuk().tambah(g, (q, n) => { const l = lelehan(q); return l > 0.35 ? campur(0xff5a1c, 0xffd24a, l) : campur(0x33272b, 0x7a5f58, n.y * 0.5 + 0.2 + sin(q.y * 1.7 + q.x) * 0.12); }).jadi();
}
export function gunung(R = 24, T = 19) { const g = new THREE.Group(), m = new THREE.Mesh(modelGunung(R, T), bahan({ kasar: 0.8, kilap: 0.2 })); g.add(m); const api = spritePendar(0xff7a2c, 15); api.position.y = T - 1; g.add(api); return { g, m, api }; }
/** Kaki tiga dengan jarum dan lampu. */
export function alatUkur() {
  const b = new Bentuk(); for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU; b.tambah(tentakel([[cos(a) * 0.25, 1.3, sin(a) * 0.25], [cos(a) * 0.6, 0.7, sin(a) * 0.6], [cos(a) * 0.95, 0, sin(a) * 0.95]], 0.07, 0.07, 8, 8), besi).tambah(bola(0.16, 0.1, 0.16, 12), 0x23343c, [cos(a) * 0.95, 0.05, sin(a) * 0.95]); }
  b.tambah(silinder(0.55, 0.7, 0.5, 26), kuning, [0, 1.6, 0]).tambah(silinder(0.4, 0.06, 0.4, 26), 0xf7f0dc, [0, 1.62, 0.5], [PI / 2, 0, 0]).tambah(kotak(0.05, 0.3, 0.03, 1), 0xe8402c, [0.06, 1.72, 0.55], [0, 0, -0.5]).tambah(silinder(0.05, 0.6), besi, [0, 2.2, 0]);
  const g = new THREE.Group(), lampu = spritePendar(0xff5040, 2.4); g.add(jala(b)); lampu.position.y = 2.6; g.add(lampu); return { g, lampu };
}
/** Batu panas yang jatuh. */
export function batuPanas() { const g = new THREE.Group(), s = spritePendar(0xff7a2c, 5); g.add(jala(new Bentuk().tambah(bentukBatu(), (p) => (sin(p.x * 5 + p.y * 4) * sin(p.z * 6) > 0.25 ? 0xff8a3c : 0x3a2a2a)), { kasar: 1 }), s); return g; }
/** Lava bantal: gumpalan bulat bertumpuk. panas = masih membara. */
export function lavaBantal(n: number, R: number, panas: boolean) {
  const b = new Bentuk(); for (let i = 0; i < n; i++) { const a = i * 2.4, r = Math.sqrt((i + 0.5) / n) * R, s = 0.9 + ((i * 7) % 5) * 0.2; b.tambah(bola(1.25 * s, 0.8 * s, 0.95 * s, 18), (p, k) => (sin(p.x * 2.6 + sin(p.z * 3)) ** 12 > 0.45 ? (panas ? 0xffb43c : 0x5b4a4a) : campur(panas ? 0xb8321a : 0x2c2629, panas ? 0xff6a24 : 0x6d6263, k.y * 0.5 + 0.4)), [cos(a) * r, 0.35 + max(0, 1 - r / R) * 0.9, sin(a) * r], [0, a, 0]); }
  return jala(b, { kasar: 0.8, kilap: panas ? 0.9 : 0.3 });
}
/** Dua tiang batu dengan lengkungan: gerbang aman. */
export function gerbangAman() {
  const b = new Bentuk(), batu = bentukBatu(), w: Warna = (p, n) => campur(0x56707a, 0xb4c4b4, n.y * 0.45 + 0.45 + sin(p.x * 3 + p.y * 4) * 0.1); for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI; b.tambah(batu, w, [cos(a) * 9, sin(a) * 9.5 - 0.6, sin(i * 2) * 0.5], [i, i * 2, i * 3], 1.9 + (i % 3) * 0.3); } return jala(b, { kasar: 1 });
}

// ---------- taman rahasia ----------
const WARNA_KARANG = [0xff6f8b, 0xffa23c, 0x9d6bff, 0x2fc7b0, 0xffd23f, 0xff5fb0];
/** Karang bercabang. i memilih warna dan bentuknya. */
export function modelKarang(i = 0) {
  const b = new Bentuk(), w = WARNA_KARANG[i % 6], n = 7 + (i % 3); for (let k = 0; k < n; k++) { const a = (k / n) * TAU + i, l = 0.75 + ((k * 5 + i) % 4) * 0.13, t: V3[] = [[0, 0, 0], [cos(a) * 0.45 * l, 0.75 * l, sin(a) * 0.45 * l], [cos(a + 0.3) * 0.85 * l, 1.65 * l, sin(a + 0.3) * 0.85 * l], [cos(a + 0.2) * 0.95 * l, 2.35 * l, sin(a + 0.2) * 0.95 * l]]; const c: Warna = (p) => campur(w, 0xfff3e0, max(0, p.y - 1.5) * 0.75); b.tambah(tentakel(t, 0.24, 0.13, 26, 10), c).tambah(tentakel([t[1], [cos(a - 0.7) * 0.95 * l, 1.35 * l, sin(a - 0.7) * 0.95 * l]], 0.16, 0.1, 10, 8), c).tambah(bola(0.135, 0.13, 0.135, 10), 0xfff3e0, t[3]).tambah(bola(0.105, 0.1, 0.105, 8), c, [cos(a - 0.7) * 0.95 * l, 1.35 * l, sin(a - 0.7) * 0.95 * l]); }
  return b.tambah(bola(0.5, 0.22, 0.5, 18), w).jadi();
}
export const karang = (i = 0) => new THREE.Mesh(modelKarang(i), bahan({ kasar: 0.25, kilap: 0.5 }));
/** Batu datar tempat menebar telur. */
export const batuTanam = () => jala(new Bentuk().tambah(bentukBatu(), (_, n) => campur(0x5c5a5e, 0xb9b2a4, n.y * 0.45 + 0.45), [0, 0.2, 0], [0, 0, 0], [2.6, 0.85, 2.3]), { kasar: 1.1 });
/** Peti tua. Tutupnya dibuka dengan memutar tutup.rotation.x. */
export function peti() {
  const g = new THREE.Group(), kayu: Warna = (p) => campur(0x5c3a20, 0xa87444, sin(p.y * 15 + p.x * 2) * 0.3 + 0.5), emas = 0xe8b23c, b = new Bentuk().tambah(kotak(2.3, 1.1, 1.4, 4), kayu, [0, 0.55, 0]), t = new Bentuk().tambah(new THREE.CylinderGeometry(0.72, 0.72, 2.3, 26, 4, false, 0, PI).rotateZ(PI / 2).rotateX(0), kayu, [0, 0, 0.7]);
  for (const x of [-0.85, 0, 0.85]) { b.tambah(kotak(0.18, 1.14, 1.46, 1), emas, [x, 0.55, 0]); t.tambah(new THREE.TorusGeometry(0.72, 0.06, 8, 24, PI).rotateY(PI / 2), emas, [x, 0, 0.7]); } b.tambah(kotak(0.36, 0.42, 0.14, 1), emas, [0, 0.95, 0.76]);
  const tutup = new THREE.Group(); tutup.position.set(0, 1.1, -0.7); tutup.add(jala(t)); g.add(jala(b), tutup); return { g, tutup };
}
/** Batu bertanda: bintang, penyu, atau bulan yang menyala. */
export function batuTanda(i: number) {
  const g = new THREE.Group(), b = new Bentuk().tambah(loft([[0.35, 1.2, 1.7], [0, 1.45, 1.95], [-0.45, 1.3, 1.8]], 30, 10), (p, n) => campur(0x5d6a6c, 0xb8bfae, n.y * 0.4 + 0.5 + sin(p.x * 6 + p.y * 5) * 0.08), [0, 1.7, 0]).tambah(bola(1.42, 1.92, 0.5, 34), (p, n) => (n.z > 0.5 ? campur(0x24343a, 0x3b5058, sin(p.x * 5 + p.y * 7) * 0.5 + 0.5) : 0x7f8c86), [0, 1.7, 0.1]), s = new THREE.Shape();
  if (i === 0) for (let k = 0; k <= 10; k++) { const a = (k / 10) * TAU + PI / 2, r = k % 2 ? 0.4 : 0.95; s[k ? "lineTo" : "moveTo"](cos(a) * r, sin(a) * r); }
  else if (i === 1) { s.absellipse(0, 0, 0.55, 0.68, 0, TAU); }
  else { s.absarc(0, 0, 0.9, 0.9, TAU - 0.9, false); s.absarc(0.55, 0, 0.72, TAU - 1.35, 1.35, true); }
  const m = new THREE.MeshBasicMaterial({ color: 0xffe27a, side: THREE.DoubleSide }), l = new THREE.Mesh(new THREE.ShapeGeometry(s, 30), m); l.position.set(0, 1.8, 0.68); g.add(jala(b, { kasar: 1 }), l);
  if (i === 1) for (const [x, y, r] of [[0, 0.92, 0.24], [0.62, 0.45, 0.2], [-0.62, 0.45, 0.2], [0.55, -0.5, 0.16], [-0.55, -0.5, 0.16]]) { const o = new THREE.Mesh(new THREE.CircleGeometry(r, 18), m.clone()); o.position.set(x, 1.8 + y, 0.67); g.add(o); }
  const c = spritePendar(0xffd75e, 6); c.material.opacity = 0.35; c.position.set(0, 1.8, -0.5); g.add(c); return g;
}
/** Dinding batu dengan dua daun pintu. */
export function pintuRahasia() {
  const g = new THREE.Group(), b = new Bentuk(), batu = bentukBatu(), w: Warna = (p, n) => campur(0x45565c, 0x93a59a, n.y * 0.45 + 0.42 + sin(p.x * 4 + p.y * 3) * 0.1);
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) b.tambah(batu, w, [s * (5.2 + (i % 4) * 2.7), 0.6 + Math.floor(i / 4) * 3, sin(i * 2.3) * 0.9], [i, i * 2, 0], 2.25 + (i % 3) * 0.25); for (let i = 0; i < 7; i++) b.tambah(batu, w, [-6 + i * 2, 9 + sin(i * 0.5) * 1.3, 0], [i, i, i], 1.9);
  g.add(jala(b, { kasar: 1.1 })); const daun = [-1, 1].map((s) => { const d = new THREE.Group(); d.add(jala(new Bentuk().tambah(kotak(3.4, 7.6, 0.9, 6), (p, n) => (abs(hypot(p.x + s * 1.7, p.y - 0.2) - 1.55) < 0.16 ? 0xe8b23c : campur(0x5d6a6c, 0xb8bfae, n.y * 0.3 + 0.5 + sin(p.y * 5) * 0.1))), { kasar: 0.8 })); d.position.set(s * 1.72, 3.7, 0); g.add(d); return d; }); return { g, daun };
}
/** Kapal selam kecil milik pemburu harta. */
export function kapalPengejar() {
  const g = new THREE.Group(), b = new Bentuk().tambah(loft([[2.6, 0.3, 0.3], [2, 0.95, 0.9], [0, 1.25, 1.15], [-2, 0.8, 0.75], [-2.8, 0.2, 0.2]], 40, 24), (p, n) => (abs(p.y) < 0.12 ? 0xe8402c : campur(0x20252c, 0x5d6670, n.y * 0.4 + 0.45))).tambah(bola(0.62, 0.5, 0.75, 20), 0xc9402c, [0, 1.05, 0.5]).tambah(cincin(0.8, 0.1), 0x8d1f16, [0, 0, -2.9]);
  for (const s of [-1, 1]) b.tambah(kotak(1.5, 0.12, 0.8, 1), 0x8d1f16, [s * 1.5, 0, -0.8], [0, s * 0.35, 0]).tambah(silinder(0.24, 0.9), besi, [s * 0.75, -0.75, 1.6], [PI / 2, 0, 0]); g.add(jala(b, { kilap: 0.8 })); for (const s of [-1, 1]) { const l = spritePendar(0xff5a40, 2.4); l.position.set(s * 0.5, 0.2, 2.6); g.add(l); } return g;
}

// ---------- panggilan radio ----------
/** Sampah: botol plastik, kaleng, dan kantong. */
export function sampahLaut(i: number) {
  const b = new Bentuk(); if (i % 3 === 0) b.tambah(silinder(0.3, 1, 0.3, 16), 0x9fdcf0).tambah(silinder(0.3, 0.35, 0.12, 16), 0x9fdcf0, [0, 0.67, 0]).tambah(silinder(0.14, 0.16), 0x2f7fd0, [0, 0.9, 0]).tambah(silinder(0.32, 0.34, 0.32, 16), 0xf06a50, [0, 0.05, 0]);
  else if (i % 3 === 1) b.tambah(silinder(0.36, 0.95, 0.36, 20), (p) => (abs(p.y) > 0.4 ? 0xd4dde0 : sin(p.y * 9) > 0 ? 0xe8402c : 0xf7f0dc)); else b.tambah(bola(0.55, 0.75, 0.4, 20), (p) => (p.y > 0.35 ? 0xdfeef2 : 0xffffff)).tambah(cincin(0.24, 0.06, 8, 18), 0xffffff, [0.2, 0.85, 0]).tambah(cincin(0.24, 0.06, 8, 18), 0xffffff, [-0.2, 0.85, 0]);
  return jala(b, { kilap: 0.9 });
}
/** Paket obat: peti putih bertanda palang hijau (bukan palang merah, karena lambang itu dilindungi). */
export const paketObat = () => jala(new Bentuk().tambah(kotak(1.3, 0.95, 0.95, 3), 0xf7f3e6).tambah(kotak(0.2, 0.58, 0.05, 1), 0x1f9e6a, [0, 0, 0.5]).tambah(kotak(0.58, 0.2, 0.05, 1), 0x1f9e6a, [0, 0, 0.5]).tambah(kotak(1.36, 0.1, 1, 1), 0xffc53d, [0, 0.36, 0]).tambah(cincin(0.24, 0.05, 8, 18), 0x3a5560, [0, 0.56, 0]));

// ---------- hiasan kapal selam ----------
/** Lentera bergantung di tiang lengkung. */
export function modelLentera() {
  const b = new Bentuk().tambah(tentakel([[0, 0, 0], [0, 0.95, 0], [0.12, 1.25, 0], [0.45, 1.3, 0]], 0.055, 0.045, 22, 9), 0xd9a02a).tambah(silinder(0.14, 0.1), 0x86530e); b.tambah(silinder(0.03, 0.14), 0xd9a02a, [0.45, 1.2, 0]).tambah(silinder(0.24, 0.16, 0.08, 18), 0x86530e, [0.45, 1.08, 0]).tambah(bola(0.2, 0.25, 0.2, 18), 0xfff2a8, [0.45, 0.82, 0]).tambah(silinder(0.24, 0.08), 0x86530e, [0.45, 0.58, 0]);
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.78; b.tambah(silinder(0.022, 0.5, 0.022, 6), 0x86530e, [0.45 + cos(a) * 0.21, 0.82, sin(a) * 0.21]); } return b.jadi();
}
export function modelSirene() { return new Bentuk().tambah(silinder(0.36, 0.14, 0.32, 24), 0x23343c, [0, 0.07, 0]).tambah(loft([[0.3, 0.05, 0.05], [0.22, 0.2, 0.2], [0, 0.27, 0.27], [-0.25, 0.28, 0.28]], 24, 14).rotateX(-PI / 2), (p) => (abs(p.y - 0.02) < 0.05 ? 0xffd2a0 : 0xff5a24), [0, 0.38, 0]).tambah(bola(0.1, 0.05, 0.06, 10), 0xffffff, [0.1, 0.52, 0.16]).jadi(); }
export function modelBintang() {
  const s = new THREE.Shape(); for (let k = 0; k <= 16; k++) { const a = (k / 16) * TAU + PI / 2, r = k % 2 ? 0.2 : k % 4 ? 0.36 : 0.62; s[k ? "lineTo" : "moveTo"](cos(a) * r, sin(a) * r); }
  return new Bentuk().tambah(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 2 }).translate(0, 0, -0.05), (p, n) => campur(0xe8a520, 0xfff0a0, n.y * 0.3 + 0.5 + p.y * 0.3)).tambah(cincin(0.44, 0.04, 8, 40), 0x1f9e86).tambah(bola(0.13, 0.13, 0.13, 16), 0x7ff0dc, [0, 0, 0.06]).jadi();
}
