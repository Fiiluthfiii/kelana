// Benda-benda ekspedisi: perkemahan, jaring hantu, gundukan pasir, kapal pemburu harta, dan hiasan hadiah untuk kapal selam.
import * as THREE from "three";
import { Bentuk, bahan, bola, campur, loft, tentakel, type V3, type Warna } from "./bentuk";
import { bentukBatu, modelBatu, spritePendar } from "./model";
import { karang, modelBintang, modelGunung, modelLentera, modelRobot, modelSirene, peti } from "./model-ekspedisi-2";
import type { IdBenda } from "./cerita-ekspedisi";
import { BENDA } from "./puing";

const { sin, cos, PI, abs, hypot, max } = Math, TAU = PI * 2;
const kotak = (x: number, y: number, z: number, s = 2) => new THREE.BoxGeometry(x, y, z, s, s, s), silinder = (r: number, t: number, r1 = r, s = 18) => new THREE.CylinderGeometry(r1, r, t, s), cincin = (R: number, r: number, a = 10, b = 36) => new THREE.TorusGeometry(R, r, a, b);
/** Batang dari a ke b. */
const batang = (b: Bentuk, a: V3, c: V3, r: number, warna: Warna) => { const A = new THREE.Vector3(...a), d = new THREE.Vector3(...c).sub(A), l = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return b.tambah(silinder(r, l, r, 9).translate(0, l / 2, 0), warna, a, [e.x, e.y, e.z]); };
const seladon: Warna = (p) => campur(0x7fa884, 0xc4d8ae, sin(p.x * 9 + p.y * 5) * sin(p.z * 8) * 0.4 + 0.55), tanahLiat: Warna = (p) => campur(0x6a4526, 0xb88450, sin(p.y * 11 + p.x * 3) * 0.3 + 0.5 + p.y * 0.2), perunggu: Warna = (p, n) => campur(0x5e6b3c, 0xd9b45c, n.y * 0.4 + 0.5 + sin(p.x * 13 + p.z * 11) * 0.18), papan: Warna = (p) => campur(0x7a5230, 0xb88650, sin(p.y * 14 + p.x * 3) * 0.35 + 0.5);

// ---------- benda kecil ----------
/** Kamera bawah laut Nenek. */
export function modelKamera() {
  const b = new Bentuk().tambah(kotak(1.15, 0.8, 0.62, 3), (p) => (abs(p.y) > 0.3 ? 0xe8a520 : 0xffc53d)).tambah(silinder(0.34, 0.42, 0.38, 28), 0x23343c, [0, -0.02, 0.45], [PI / 2, 0, 0]).tambah(cincin(0.33, 0.06), 0xe8553f, [0, -0.02, 0.66]).tambah(bola(0.27, 0.27, 0.1, 20), 0x5fc9e8, [0, -0.02, 0.64]).tambah(bola(0.08, 0.08, 0.05, 10), 0xffffff, [0.1, 0.09, 0.73]);
  b.tambah(kotak(0.42, 0.18, 0.36), 0x23343c, [0, 0.48, 0]).tambah(silinder(0.09, 0.12), 0xe8553f, [0.4, 0.46, 0]).pasang(cincin(0.24, 0.055, 8, 20), 0x23343c, [0.62, 0, 0], [0, PI / 2, 0], [1, 1.3, 1]);
  return b.jadi();
}
export function modelKoin() {
  const s = new THREE.Shape(); s.absarc(0, 0, 0.62, 0, TAU); const l = new THREE.Path(); l.moveTo(-0.15, -0.15); l.lineTo(0.15, -0.15); l.lineTo(0.15, 0.15); l.lineTo(-0.15, 0.15); l.closePath(); s.holes.push(l);
  const b = new Bentuk().tambah(new THREE.ExtrudeGeometry(s, { depth: 0.09, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 40 }).translate(0, 0, -0.045), perunggu).tambah(cincin(0.57, 0.05, 8, 44), perunggu);
  // Empat tulisan timbul di sekeliling lubang, hanya kesannya.
  for (const [x, y] of [[0, 0.36], [0, -0.36], [0.36, 0], [-0.36, 0]]) for (const s of [1, -1]) b.tambah(kotak(0.2, 0.035, 0.03, 1), 0xf0d488, [x, y + 0.06, s * 0.075]).tambah(kotak(0.2, 0.035, 0.03, 1), 0xf0d488, [x, y - 0.04, s * 0.075]).tambah(kotak(0.035, 0.2, 0.03, 1), 0xf0d488, [x, y, s * 0.075]);
  return b.jadi();
}
const halus = (g: THREE.LatheGeometry) => { g.computeVertexNormals(); return g; };
const mangkuk = () => halus(new THREE.LatheGeometry([[0, 0.1], [0.2, 0.1], [0.24, 0], [0.3, 0.02], [0.32, 0.12], [0.62, 0.34], [0.78, 0.62], [0.8, 0.66], [0.76, 0.66], [0.58, 0.38], [0.3, 0.19], [0, 0.17]].map(([x, y]) => new THREE.Vector2(x, y)), 40));
export const modelMangkuk = () => new Bentuk().tambah(mangkuk(), seladon).tambah(cincin(0.78, 0.022, 6, 44), 0xe8f0d8, [0, 0.655, 0], [PI / 2, 0, 0]).jadi();
export function modelTumpukan() { const b = new Bentuk(), g = mangkuk(); for (let i = 0; i < 6; i++) b.tambah(g, (p, n) => (n.y < -0.2 ? 0x5f8468 : (seladon as (p: THREE.Vector3, n: THREE.Vector3) => THREE.Color)(p, n)), [sin(i * 2.1) * 0.03, i * 0.2, cos(i * 1.7) * 0.03], [sin(i) * 0.04, i, cos(i * 2) * 0.04]); return b.jadi(); }
export const modelGuci = () => new Bentuk().tambah(BENDA.guci(), tanahLiat, [0, 0, 0], [0, 0, 0], 1.25).pasang(cincin(0.1, 0.035, 8, 16), 0x5a3a20, [0.4, 1.08, 0], [PI / 2, 0, 0]).tambah(cincin(0.55, 0.03, 6, 26), 0x4c301a, [0, 0.72, 0], [PI / 2, 0, 0]).jadi();
/** Botol dengan gulungan kertas. Kacanya dibuat terpisah supaya bening. */
export function botol() {
  const g = new THREE.Group(), kaca = halus(new THREE.LatheGeometry([[0, -0.7], [0.3, -0.7], [0.36, -0.62], [0.36, 0.18], [0.3, 0.36], [0.13, 0.56], [0.12, 0.8], [0.16, 0.83], [0.16, 0.9], [0.1, 0.9]].map(([x, y]) => new THREE.Vector2(x, y)), 28));
  g.add(new THREE.Mesh(new Bentuk().tambah(silinder(0.13, 0.86, 0.13, 18), (p) => (abs(p.y) > 0.36 ? 0xd8bf86 : 0xf3e4b8), [0.03, -0.2, 0], [0.14, 0, 0.12]).tambah(cincin(0.135, 0.03, 8, 18), 0xd0432e, [0.03, -0.2, 0], [PI / 2 + 0.14, 0, 0.12]).tambah(silinder(0.1, 0.22, 0.12, 14), 0xa87444, [0, 0.93, 0]).jadi(), bahan({ kasar: 0.2, kilap: 0.6 })));
  const m = new THREE.Mesh(kaca, new THREE.MeshPhongMaterial({ color: 0x8fe0c4, transparent: true, opacity: 0.36, shininess: 120, specular: 0xffffff, side: THREE.DoubleSide, depthWrite: false })); m.renderOrder = 2; g.add(m); return g;
}
/** Cangkang keong besar. */
export function modelCangkang() {
  const b = new Bentuk(), t: V3[] = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = u * TAU * 2.6, r = 0.05 + u * u * 0.5; t.push([cos(a) * r, 0.75 - u * 1.05, sin(a) * r]); }
  const g = tentakel(t, 0.06, 0.52, 90, 18); return b.tambah(g, (p) => (sin(Math.atan2(p.z, p.x) * 7 + p.y * 9) > 0.35 ? 0xe88a5a : 0xffe2bd)).tambah(bola(0.4, 0.34, 0.2, 20), 0xffa3a0, [0.36, -0.36, 0.28], [0, 0.6, 0]).jadi();
}

// ---------- hiasan kapal selam ----------
/** Topi detektif: dua lidah topi, kain kotak-kotak, dan telinga yang diikat di atas. */
export function modelTopi() {
  const kain: Warna = (p) => { const a = Math.atan2(p.z, p.x), k = sin(a * 9) > 0.55, m = sin(p.y * 16) > 0.6; return k && m ? 0x4a2c16 : k || m ? 0x7c5230 : 0xb98a56; };
  const g = new THREE.SphereGeometry(1, 40, 22, 0, TAU, 0, PI / 2); return new Bentuk().tambah(g, kain, [0, 0, 0], [0, 0, 0], [0.92, 0.82, 1]).tambah(cincin(0.93, 0.07, 10, 44), 0x4a2c16, [0, 0.03, 0], [PI / 2, 0, 0], [1, 1.08, 1])
    .tambah(bola(0.62, 0.06, 0.5, 26), kain, [0, 0.0, 1.12], [0.24, 0, 0]).tambah(bola(0.62, 0.06, 0.5, 26), kain, [0, 0.0, -1.12], [-0.24, 0, 0]).pasang(bola(0.09, 0.5, 0.42, 20), kain, [0.7, 0.52, 0], [0, 0, 0.62]).pasang(bola(0.26, 0.13, 0.15, 14), 0xe8553f, [0.2, 0.92, 0], [0, 0, 0.35]).tambah(bola(0.12, 0.12, 0.12, 14), 0xc13a28, [0, 0.9, 0]).jadi();
}
/** Pelampung merah putih, menghadap ke samping (+x). */
export const modelPelampung = () => { const b = new Bentuk().tambah(cincin(0.62, 0.2, 18, 64).rotateY(PI / 2), (p) => (((Math.atan2(p.y, p.z) / TAU) * 8 + 8.5) % 2 < 1 ? 0xffffff : 0xe8402c)); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + PI / 8; b.tambah(cincin(0.21, 0.035, 8, 20), 0xffc53d, [0, sin(a) * 0.62, cos(a) * 0.62], [PI / 2 - a, 0, 0]); } return b.jadi(); };
export function modelTiangBendera() { return new Bentuk().tambah(silinder(0.045, 1.9, 0.035, 10).translate(0, 0.95, 0), 0xd9c08a).tambah(bola(0.1, 0.1, 0.1, 14), 0xffc53d, [0, 1.94, 0]).tambah(silinder(0.12, 0.12, 0.08), 0x86530e).jadi(); }
/** Kain bendera, berkibar ke belakang (-z). Gambarnya kompas kuning. */
export function modelKain() {
  const p = 1.35, t = 0.84, W = 54, H = 34, g = new THREE.PlaneGeometry(p, t, W, H).rotateY(PI / 2).translate(0, 0, -p / 2);
  return new Bentuk().tambah(g, (q) => { const z = q.z + p / 2, y = q.y, r = hypot(z, y), a = Math.atan2(y, z), bintang = r < 0.1 + 0.24 * max(0, abs(cos(a * 2)) ** 6); return bintang ? 0xffd75e : abs(r - 0.3) < 0.025 ? 0xfff3cf : abs(y) > t / 2 - 0.09 ? 0xffc53d : 0x1f9e86; }).jadi();
}
export const gerakKain = { kepala: 0, panjang: 1.35, ekorX: 0.17, gelombang: 5, kilap: 0.3, kasar: 0.1 };

/** Benda untuk difoto dan dipajang di jendela. */
export function bendaUtuh(id: IdBenda | "kamera"): THREE.Object3D {
  if (id === "botol") return botol(); if (id === "peti") { const p = peti(), k = karang(1); p.tutup.rotation.x = -1.5; k.scale.setScalar(0.5); k.position.y = 0.9; p.g.add(k); return p.g; } const m = (g: THREE.BufferGeometry) => new THREE.Mesh(g, bahan({ kasar: 0.12, kilap: 0.7 }));
  if (id === "bendera") { const g = new THREE.Group(), k = m(modelKain()); k.position.set(0, 1.42, -0.03); g.add(m(modelTiangBendera()), k); return g; }
  return m({ kamera: modelKamera, koin: modelKoin, mangkuk: modelMangkuk, guci: modelGuci, tumpukan: modelTumpukan, cangkang: modelCangkang, topi: modelTopi, pelampung: modelPelampung, lentera: modelLentera, robot: modelRobot, sirene: modelSirene, bintang: modelBintang, gunung: modelGunung }[id]());
}

// ---------- detektif ----------
/** Perkemahan Nenek di dasar laut: kaki tiga kamera yang kosong, peti alat, lentera, dan bendera kecil. */
export function perkemahan() {
  const b = new Bentuk(), besi = 0x3a5560, g = new THREE.Group();
  for (let i = 0; i < 3; i++) { const a = (i / 3) * TAU + 0.4; batang(b, [cos(a) * 1.5, -0.2, sin(a) * 1.5], [cos(a) * 0.12, 2.6, sin(a) * 0.12], 0.075, 0xffc53d); b.tambah(bola(0.17, 0.12, 0.17, 12), 0x23343c, [cos(a) * 1.5, 0, sin(a) * 1.5]); } b.tambah(silinder(0.3, 0.14, 0.3), besi, [0, 2.66, 0]).tambah(silinder(0.08, 0.22), 0xe8553f, [0, 2.82, 0]);
  for (const [x, y, z, s, r] of [[-3.4, 0.6, 0.6, 1.3, 0.3], [-3.1, 0.45, 2.3, 1, -0.4], [-3.35, 1.6, 0.7, 0.85, 0.7]] as const) b.tambah(kotak(1.5, 1.05, 1.05, 4), papan, [x, y, z], [0, r, 0], s * 0.9).tambah(kotak(1.56, 0.12, 1.1, 1), besi, [x, y + 0.28 * s, z], [0, r, 0], s * 0.9).tambah(kotak(1.56, 0.12, 1.1, 1), besi, [x, y - 0.28 * s, z], [0, r, 0], s * 0.9);
  // tenda kecil terbuka di depan
  b.tambah(loft([[1.7, 1.7, 1.75], [0.4, 1.75, 1.85], [-1.2, 1.5, 1.6], [-1.9, 0.5, 0.5]], 26, 26), (p, n) => (sin(p.x * 5) > 0 ? 0xf2f7f2 : campur(0xd65a44, 0xf0745a, n.y)), [3.2, 0, -0.6], [0, -0.7, 0]).tambah(cincin(1.72, 0.09, 8, 40), 0xffc53d, [3.2 - sin(0.7) * 1.7, 0, -0.6 + cos(0.7) * 1.7], [0, -0.7, 0]);
  batang(b, [-1.6, -0.2, -2.6], [-1.6, 3.3, -2.6], 0.07, 0xd9c08a); batang(b, [-1.6, 3.2, -2.6], [-0.7, 3.2, -2.6], 0.05, 0xd9c08a); b.tambah(bola(0.3, 0.36, 0.3, 18), 0xffe9a8, [-0.7, 2.7, -2.6]).tambah(silinder(0.24, 0.12), besi, [-0.7, 3.06, -2.6]).tambah(silinder(0.24, 0.12), besi, [-0.7, 2.34, -2.6]);
  g.add(new THREE.Mesh(b.jadi(), bahan({ kasar: 0.2, kilap: 0.5 }))); const s = spritePendar(0xffc870, 4.4); s.position.set(-0.7, 2.7, -2.6); g.add(s); return g;
}
/** Tiga petunjuk: timbunan cangkang, tinta, dan bekas pengisap. */
export function petunjuk(i: number) {
  const g = new THREE.Group(), b = new Bentuk(), acak = (n: number) => { const v = sin(n * 91.7 + 3.1) * 4375.85; return v - Math.floor(v); };
  if (i === 0) { for (let k = 0; k < 26; k++) { const a = k * 2.4, r = Math.sqrt(k / 26) * 1.5; b.tambah(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, PI / 2), (p, n) => (sin(Math.atan2(p.z, p.x) * 11) > 0.2 ? 0xffd9b0 : campur(0xd98a6a, 0xf2b08c, n.y)), [cos(a) * r, 0.12 + (1.5 - r) * 0.34, sin(a) * r], [acak(k) * 2.4 - 1.2, a, acak(k + 7) * 2.4 - 1.2], [0.36 + acak(k + 3) * 0.18, 0.2, 0.32 + acak(k + 5) * 0.12]); } for (let k = 0; k < 4; k++) b.tambah(tentakel([[0, 0, 0], [0.35, 0.3, 0], [0.75, 0.15, 0.1]], 0.12, 0.05, 10, 8), 0xd9502e, [cos(k * 1.9) * 0.8, 0.45, sin(k * 1.9) * 0.8], [0, k * 2, 0.2]); g.add(new THREE.Mesh(b.jadi(), bahan({ kasar: 0.3, kilap: 0.7 }))); }
  else if (i === 1) for (let k = 0; k < 24; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: kepul(), color: k % 3 ? 0x120e1c : 0x2a2038, transparent: true, opacity: 0.8, depthWrite: false })); const a = k * 2.4, r = Math.sqrt(k / 24) * 2.2; s.position.set(cos(a) * r, 0.8 + acak(k) * 2.1, sin(a) * r); s.scale.setScalar(2.1 + acak(k + 4) * 1.6); s.userData.p = k; g.add(s); }
  else { // Dua lengan yang menyeret: tiap lengan meninggalkan dua baris bekas bulat yang makin kecil ke ujung.
    for (const [z0, a, n] of [[-0.95, 0.5, 9], [0.95, -0.6, 9], [0.1, 0.1, 10]]) for (let k = 0; k < n; k++) { const u = k / (n - 1), x = -3 + u * 5.4, z = z0 + sin(u * 4 + a) * 0.6, R = 0.21 - u * 0.09; for (const s of [-1, 1]) b.tambah(cincin(R, 0.055, 6, 20), 0xf0d8a4, [x + s * 0.1, 0.09, z + s * 0.27], [PI / 2, 0, 0]).tambah(bola(R * 0.86, 0.03, R * 0.86, 14), 0x5c4327, [x + s * 0.1, 0.08, z + s * 0.27]); } g.add(new THREE.Mesh(b.jadi(), bahan({ kasar: 0.2, kilap: 0.1 }))); }
  return g;
}
let texKepul: THREE.CanvasTexture;
/** Gumpalan lembut untuk tinta, pasir, dan gelembung halus. */
export function kepul() {
  if (texKepul) return texKepul; const k = document.createElement("canvas"); k.width = k.height = 128; const c = k.getContext("2d")!;
  for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i / 26) * 34, x = 64 + cos(a) * r, y = 64 + sin(a) * r, R = 15 + ((i * 7) % 11), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  return (texKepul = new THREE.CanvasTexture(k));
}
let geoBatu: THREE.BufferGeometry;
export const batuBiasa = () => new THREE.Mesh((geoBatu ??= modelBatu()), bahan({ kasar: 1.2, kilap: 0.25 }));
/** Mata gurita yang menyamar: dibuka dan ditutup dengan skala y. */
export function mataMenyamar() { const b = new Bentuk().pasang(bola(0.2, 0.2, 0.16, 18), 0xffe27a, [0.34, 0, 0]).pasang(kotak(0.26, 0.07, 0.06, 1), 0x141018, [0.34, 0, 0.15]).pasang(bola(0.045, 0.045, 0.03, 8), 0xffffff, [0.4, 0.08, 0.16]); return new THREE.Mesh(b.jadi(), bahan({ kilap: 1 })); }
/** Sarang gurita: batu-batu dan cangkang yang ditumpuk seperti pintu. */
export function sarang() {
  const b = new Bentuk(), batu = bentukBatu(); const abu: Warna = (p, n) => campur(0x46545c, 0x93a098, n.y * 0.45 + 0.45 + sin(p.x * 6 + p.z * 5) * 0.12);
  for (let i = 0; i < 9; i++) { const a = -0.4 + (i / 8) * (PI + 0.8); b.tambah(batu, abu, [cos(a) * 3, 0.5 + (i % 2) * 0.35, -sin(a) * 2.5], [i, i * 2, 0], 1.1 + (i % 3) * 0.25); } for (let i = 0; i < 5; i++) b.tambah(batu, abu, [-2 + i, 2.1 + sin(i * 1.3) * 0.2, -2.2], [i * 2, i, 0], 0.85);
  for (let i = 0; i < 9; i++) b.tambah(new THREE.SphereGeometry(1, 16, 8, 0, TAU, 0, PI / 2), i % 2 ? 0xffd9b0 : 0xe8a07c, [-1.9 + i * 0.48, 0.2 + (i % 3) * 0.16, 1.5 + sin(i * 2) * 0.35], [sin(i) * 0.7, i, cos(i) * 0.6], [0.34, 0.2, 0.3]);
  return new THREE.Mesh(b.jadi(), bahan({ kasar: 1, kilap: 0.4, teduh: 0.6 }));
}

// ---------- penolong ----------
let texJaring: THREE.CanvasTexture;
function polaJaring() {
  if (texJaring) return texJaring; const k = document.createElement("canvas"); k.width = k.height = 128; const c = k.getContext("2d")!; c.strokeStyle = "#d8f0d0"; c.lineWidth = 9; c.lineCap = "round";
  c.beginPath(); for (const d of [-128, 0, 128]) { c.moveTo(d, 0); c.lineTo(d + 128, 128); c.moveTo(d + 128, 0); c.lineTo(d, 128); } c.stroke(); c.fillStyle = "#f2fff0"; for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128], [64, 64]]) { c.beginPath(); c.arc(x, y, 11, 0, 7); c.fill(); }
  texJaring = new THREE.CanvasTexture(k); texJaring.wrapS = texJaring.wrapT = THREE.RepeatWrapping; texJaring.anisotropy = 8; return texJaring;
}
const matJaring = () => new THREE.MeshLambertMaterial({ map: polaJaring(), color: 0x59c2a0, alphaTest: 0.42, side: THREE.DoubleSide, transparent: false });
/** Lembaran jaring dari rumus. */
export function jaring(f: (u: number, v: number) => V3, nu: number, nv: number, ulangU: number, ulangV: number) {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.attributes.position, t = g.attributes.uv; for (let i = 0; i < p.count; i++) { const u = t.getX(i), v = t.getY(i); p.setXYZ(i, ...f(u, v)); t.setXY(i, u * ulangU, v * ulangV); } g.computeVertexNormals(); return new THREE.Mesh(g, matJaring());
}
/** Bungkus jaring di sekeliling penyu, dan ekornya yang tersangkut ke karang di bawah. */
export function jaringHantu(turun: number) {
  const g = new THREE.Group(), bungkus = jaring((u, v) => { const a = u * TAU, h = 1 - v * 1.05, r = Math.sqrt(max(0.02, 1 - h * h * 0.92)) * (1 + sin(a * 5 + v * 6) * 0.07); return [cos(a) * r * 3.1, h * 1.5 + 0.1, sin(a) * r * 3.3]; }, 60, 26, 20, 7);
  const ekor = jaring((u, v) => { const a = u * TAU, r = 1.6 * (1 - v * 0.75) + sin(a * 3 + v * 7) * 0.3 + v * v * 1.7; return [cos(a) * r + sin(v * 4) * 0.8, -0.9 - v * (turun - 0.6), sin(a) * r + cos(v * 3) * 0.7]; }, 40, 30, 11, Math.round(turun * 1.7));
  const b = new Bentuk(); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.tambah(bola(0.3, 0.22, 0.22, 16), 0xf07a2a, [cos(a) * 3.2, 0.3 + sin(i * 2) * 0.5, sin(a) * 3.4], [0, -a, 0]); } const apung = new THREE.Mesh(b.jadi(), bahan({ kilap: 0.7 }));
  g.add(bungkus, ekor, apung); return { g, bungkus, ekor, apung };
}
/** Simpul tali yang harus dipotong. */
export const modelSimpul = () => new Bentuk().tambah(new THREE.TorusKnotGeometry(0.36, 0.13, 70, 12, 2, 3), (p) => (sin(p.x * 22 + p.y * 18) > 0 ? 0xff7a3c : 0xffb45e)).jadi();

// ---------- arkeolog ----------
export function modelGundukan() {
  const g = new THREE.SphereGeometry(1, 40, 18, 0, TAU, 0, PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = hypot(x, z), a = Math.atan2(z, x), h = max(0, 1 - r * r) ** 1.4; p.setXYZ(i, x * (1 + sin(a * 3) * 0.08), h * 0.62 + sin(x * 7 + z * 5) * 0.02 * h - 0.04, z * (1 + cos(a * 4) * 0.07)); } g.computeVertexNormals();
  return new Bentuk().tambah(g, (q) => campur(0xe2c48e, 0xfff0cc, sin(q.x * 9 + q.z * 4) * 0.25 + 0.5)).jadi();
}
/** Kapal pemburu harta (atau kapal patroli yang biru putih), tampak dari bawah: lambung gelap, derek, dan baling-baling. */
export function kapalPemburu(patroli = false) {
  const g = new THREE.Group(), b = new Bentuk().tambah(loft([[9.5, 0.2, 0.4, 0.8], [8, 1.3, 1.2, 0.4], [4, 2.7, 1.8], [-4, 2.9, 1.9], [-7.5, 2.6, 1.7], [-8.4, 2.2, 1.3], [-8.5, 0.1, 0.1]], 60, 30), (p, n) => (p.y > 0.85 ? (patroli ? 0xf4f8fa : 0x2a2f38) : abs(p.y - 0.7) < 0.14 ? (patroli ? 0xffc53d : 0xd8d2c0) : campur(patroli ? 0x1d4f8f : 0x4a1c1c, patroli ? 0x3f7fc4 : 0x7d2a24, n.y * 0.3 + 0.5 + sin(p.z * 5 + p.y * 7) * 0.15)));
  b.tambah(kotak(0.24, 1.4, 5), 0x35181a, [0, -2, -3.5]).tambah(bola(0.2, 0.2, 0.36, 12), 0xb89038, [0, -1.7, -8.3]); for (let i = 0; i < 4; i++) b.tambah(kotak(0.32, 1, 0.08, 1), 0xd0a848, [sin(i * PI / 2) * 0.6, -1.7 + cos(i * PI / 2) * 0.6, -8.4], [0.5, 0, -i * PI / 2]); b.tambah(kotak(3, 2.4, 3.6), 0x3a404a, [0, 2.8, -4]); batang(b, [0, 1.6, 1], [0, 6, 3.4], 0.22, 0xd9a02a);
  g.add(new THREE.Mesh(b.jadi(), bahan({ kasar: 0.7, kilap: 0.4 }))); if (patroli) for (const s of [-1, 1]) { const l = spritePendar(s > 0 ? 0xff5040 : 0x40a0ff, 9); l.position.set(s * 2.4, 0.6, 2); l.name = "lampu"; g.add(l); } return g;
}
/** Capit besi: badan dan empat jari yang bisa membuka. */
export function capit() {
  const g = new THREE.Group(), besi: Warna = (p, n) => campur(0x4a5058, 0xa8b0b4, n.y * 0.3 + 0.45 + sin(p.y * 9 + p.x * 5) * 0.12), mat = bahan({ kasar: 0.6, kilap: 0.9 }); g.add(new THREE.Mesh(new Bentuk().tambah(silinder(0.62, 0.9, 0.42, 20), besi).tambah(silinder(0.75, 0.24, 0.75, 20), 0xd9a02a, [0, -0.3, 0]).jadi(), mat));
  const jari = new Bentuk().tambah(tentakel([[0, 0, 0], [0.95, -0.35, 0], [1.25, -1.2, 0], [0.75, -2, 0], [0.15, -2.25, 0]], 0.2, 0.1, 22, 10), besi).tambah(bola(0.24, 0.24, 0.24, 14), 0xd9a02a).jadi(), daftar: THREE.Group[] = []; for (let i = 0; i < 4; i++) { const p = new THREE.Group(), q = new THREE.Group(); p.rotation.y = (i * PI) / 2; q.position.set(0.5, -0.3, 0); q.add(new THREE.Mesh(jari, mat)); p.add(q); g.add(p); daftar.push(q); } return { g, jari: daftar };
}
/** Pelampung tanda: bola merah bergaris putih dengan lampu, tergantung di atas jangkarnya. */
export function pelampungTanda() { const g = new THREE.Group(); g.add(new THREE.Mesh(new Bentuk().tambah(bola(0.8, 0.95, 0.8, 26), (p) => (abs(p.y) < 0.2 ? 0xffffff : 0xf0452c)).tambah(silinder(0.1, 0.9), 0xffffff, [0, 1.2, 0]).tambah(bola(0.2, 0.2, 0.2, 14), 0xffd75e, [0, 1.72, 0]).tambah(silinder(0.05, 5.4), 0xe9e2c8, [0, -3.4, 0]).tambah(silinder(0.7, 0.36, 0.55), 0x4a5058, [0, -6.1, 0]).jadi(), bahan({ kilap: 0.8 }))); const s = spritePendar(0xffb52e, 3.4); s.position.y = 1.72; g.add(s); return g; }
/** Lingkaran cahaya di tempat yang harus didatangi. */
export function gelang(warna: number, r = 2.4) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 8, 60).rotateX(PI / 2), new THREE.MeshBasicMaterial({ color: warna, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.add(spritePendar(warna, r * 1.5)); return m; }
/** Kerucut lampu sorot dari permukaan. */
export function sorotan(t: number, r: number) {
  return new THREE.Mesh(new THREE.CylinderGeometry(0.5, r, t, 36, 1, true).translate(0, -t / 2, 0), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uW: { value: new THREE.Color(0xfff2b8) }, uK: { value: 0.4 }, uT: { value: t } },
    vertexShader: "uniform float uT; varying float y; varying vec3 n, e; void main(){ y = -position.y / uT; vec4 m = modelViewMatrix * vec4(position, 1.); n = normalize(normalMatrix * normal); e = normalize(-m.xyz); gl_Position = projectionMatrix * m; }",
    fragmentShader: "uniform vec3 uW; uniform float uK; varying float y; varying vec3 n, e; void main(){ gl_FragColor = vec4(uW * uK * (1. - y * .55) * pow(abs(dot(normalize(n), normalize(e))), 1.3), 1.); }" }));
}
