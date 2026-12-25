// Model 3D kapal, biota, dan benda. Semuanya menghadap +z.
import * as THREE from "three";
import type { IdBiota } from "./biota";
import { FAUNA } from "./fauna";
import { ringkas } from "./ringan";
import { Bentuk, bahan, bola, campur, geser, loft, punggungPerut, sirip, tentakel, type Bahan, type Gerak, type V3 } from "./bentuk";

export interface Nyala { p: V3; warna: number; besar: number; kedip?: number }
export interface DefModel { geo: () => THREE.BufferGeometry; gerak: Gerak; tempo: number; nyala?: Nyala[] }

const { sin, cos, PI, abs } = Math;
const TAU = PI * 2;

function modelBadut() {
  const strip = (p: THREE.Vector3, n: THREE.Vector3) => {
    for (const [z, w] of [[0.36, 0.075], [-0.04, 0.09], [-0.5, 0.05]]) {
      const d = abs(p.z - z - p.y * p.y * 0.35);
      if (d < w) return 0xffffff;
      if (d < w + 0.035) return 0x1b1f2a;
    }
    return campur(0xffa24a, 0xff6a10, n.y * 0.6 + 0.6);
  };
  const tepi = (p: THREE.Vector3) => (Math.hypot(p.y, p.z + 0.62) > 0.4 ? 0x1b1f2a : 0xff7d1f);
  return new Bentuk()
    .tambah(loft([[0.68, 0.03, 0.03], [0.58, 0.13, 0.17], [0.25, 0.23, 0.36], [-0.15, 0.2, 0.36], [-0.5, 0.08, 0.17], [-0.64, 0.05, 0.13]], 64, 28), strip)
    .tambah(sirip([[-0.58, 0.1], [-0.82, 0.3], [-1.02, 0.2], [-1.05, 0], [-1.02, -0.2], [-0.82, -0.3], [-0.58, -0.1]]), tepi)
    .tambah(sirip([[0.25, 0.3], [0.08, 0.55], [-0.12, 0.47], [-0.32, 0.52], [-0.42, 0.2]]), 0xff7d1f)
    .tambah(sirip([[-0.1, -0.3], [-0.24, -0.55], [-0.4, -0.45], [-0.42, -0.18]]), 0xff7d1f)
    .pasang(sirip([[0, 0.05], [-0.18, 0.19], [-0.34, 0.08], [-0.32, -0.12], [-0.1, -0.12]]), 0xff8f35, [0.22, -0.06, 0.2], [0, -0.75, 0])
    .mata(0.13, 0.08, 0.5, 0.075).jadi();
}

function modelPenyu() {
  const tempurung = (p: THREE.Vector3, n: THREE.Vector3) => {
    if (n.y < -0.1) return 0xe9dcab;
    const a = sin(p.z * 4.2 + sin(p.x * 3) * 0.5), b = sin(p.x * 4.6 + 1.57);
    return Math.min(abs(a), abs(b)) < 0.16 ? 0xd9c27a : campur(0x4c5a2b, 0x8a7434, n.y);
  };
  const kulit = (p: THREE.Vector3) => (sin(p.x * 15) * sin(p.z * 15) > 0.25 ? 0x54784a : 0x8db47c);
  return new Bentuk()
    .tambah(bola(1.32, 0.62, 1.65, 52), tempurung)
    .tambah(bola(1.42, 0.12, 1.75, 40), 0x8f7f42, [0, -0.08, 0])
    .tambah(loft([[2.75, 0.04, 0.04, 0.12], [2.6, 0.25, 0.24, 0.1], [2.25, 0.38, 0.36, 0.1], [1.85, 0.28, 0.26, 0], [1.3, 0.3, 0.26, -0.05]]), kulit)
    .mata(0.3, 0.2, 2.42, 0.085)
    .pasang(sirip([[0.35, 0], [0.42, 0.9], [-0.1, 2], [-0.75, 2.55], [-0.62, 1.7], [-0.45, 0.6], [-0.3, 0]], 0.11), kulit, [0.95, -0.12, 1], [0, 0, -PI / 2])
    .pasang(sirip([[0.25, 0], [0.1, 0.7], [-0.45, 1.05], [-0.5, 0.5], [-0.25, 0]], 0.1), kulit, [0.8, -0.12, -1.15], [0, 0, -PI / 2 - 0.1])
    .tambah(bola(0.12, 0.08, 0.35, 10), kulit, [0, -0.1, -1.75]).jadi();
}

function modelManta() {
  const s = 40, r = 14, pos: number[] = [], idx: number[] = [];
  // Badan dan sayap satu lembar tebal: tebal di tengah, tipis di ujung.
  for (const sisi of [1, -1]) for (let i = 0; i <= s; i++) for (let j = 0; j <= r; j++) {
    const u = (i / s) * 2 - 1, a = abs(u), v = j / r;
    const depan = 1.9 - a * 0.9 - a * a * 1.5, belakang = -1.7 + a * 1.35 - a * a * 0.9 + (a > 0.12 ? 0 : (0.12 - a) * -4);
    pos.push(u * 4.8, sisi * 0.52 * (1 - a) ** 1.5 * sin(PI * v) ** 0.7, depan + (belakang - depan) * v);
  }
  const n = (s + 1) * (r + 1);
  for (let k = 0; k < 2; k++) for (let i = 0; i < s; i++) for (let j = 0; j < r; j++) {
    const a = k * n + i * (r + 1) + j, b = a + 1, c = a + r + 1, d = c + 1;
    if (k === 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  g.computeBoundingBox();
  const kulit = (p: THREE.Vector3, nn: THREE.Vector3) => {
    if (nn.y < 0) return abs(p.x) > 3.6 ? 0x60798e : p.z < 0.9 && p.z > 0.1 && abs(p.x) > 0.3 && abs(p.x) < 0.9 && sin(p.z * 24) > 0.4 ? 0x52677a : 0xeaf3f6;
    const bahu = Math.hypot((abs(p.x) - 1.15) * 0.85, p.z - 0.55);
    return bahu < 0.55 ? 0xe8f1f5 : campur(0x1c2c42, 0x31506e, abs(p.x) / 5);
  };
  return new Bentuk().tambah(g, kulit)
    .pasang(sirip([[0, 0.22], [0.8, 0.2], [1.05, 0], [0.75, -0.24], [0, -0.22]], 0.09), 0x2a4058, [0.72, -0.05, 1.45], [0, 0.12, 0])
    .mata(0.8, 0.08, 1.35, 0.11)
    .tambah(tentakel([[0, 0, -1.8], [0, 0.05, -3.4], [0, 0, -5.4]], 0.09, 0.015), 0x1c2c42)
    .tambah(sirip([[0, 0], [-0.25, 0.3], [-0.45, 0]], 0.05), 0x1c2c42, [0, 0.05, -1.85]).jadi();
}

function modelCoelacanth() {
  const bercak = [[1.2, 0.4], [0.8, -0.3], [0.45, 0.45], [0.1, -0.05], [-0.25, 0.35], [-0.5, -0.35], [-0.9, 0.1], [-1.25, 0.25], [-1.3, -0.2], [1.5, -0.15], [0.55, 0.05], [-0.8, 0.5]];
  const sisik = (p: THREE.Vector3, n: THREE.Vector3) => {
    for (let i = 0; i < bercak.length; i++) if (Math.hypot((p.z - bercak[i][0]) * 0.8, p.y - bercak[i][1]) < 0.085 + (i % 3) * 0.028) return 0xe3edf6;
    return campur(0x39598c, 0x5c8bc4, n.y * 0.5 + 0.4 + sin(p.z * 34) * sin(p.y * 34) * 0.16);
  };
  const cuping = sirip([[0.14, 0], [0.16, -0.45], [0.3, -0.85], [0, -1.08], [-0.34, -0.9], [-0.16, -0.45], [-0.14, 0]], 0.1);
  return new Bentuk()
    .tambah(loft([[2.3, 0.1, 0.12, -0.1], [2.1, 0.34, 0.38, -0.05], [1.5, 0.52, 0.66], [0.6, 0.55, 0.82], [-0.6, 0.42, 0.7], [-1.6, 0.2, 0.44], [-2, 0.1, 0.36]], 72, 36), sisik)
    .tambah(sirip([[-1.85, 0.36], [-2.35, 0.72], [-2.75, 0.52], [-2.85, 0.15], [-3.2, 0.18], [-3.3, 0], [-3.2, -0.18], [-2.85, -0.15], [-2.75, -0.52], [-2.35, -0.72], [-1.85, -0.36]], 0.09), 0x35568a)
    .tambah(sirip([[0.9, 0.7], [0.65, 1.4], [0.35, 1.3], [0.05, 0.72]], 0.08), 0x35568a)
    .tambah(cuping, 0x3f659c, [0, 0.5, -0.75], [PI - 0.5, 0, 0], 0.85).tambah(cuping, 0x3f659c, [0, -0.5, -0.95], [0.5, 0, 0], 0.85)
    .pasang(cuping, 0x4a73ae, [0.42, -0.25, 0.95], [0.7, 0, 0.75], [1.15, 1.15, 1.15]).pasang(cuping, 0x3f659c, [0.3, -0.55, -0.1], [0.6, 0, 0.45])
    .mata(0.42, 0.16, 1.72, 0.17, 0x17241e, 0xd6f09a)
    .tambah(tentakel([[-0.36, -0.2, 1.85], [0, -0.24, 2.32], [0.36, -0.2, 1.85]], 0.028, 0.028), 0x1d3357).jadi();
}

function modelLentera() {
  return new Bentuk()
    .tambah(loft([[0.85, 0.05, 0.08], [0.72, 0.17, 0.24], [0.35, 0.22, 0.32], [-0.3, 0.13, 0.2], [-0.75, 0.05, 0.08]]), punggungPerut(0x39536b, 0xb9d0da))
    .tambah(sirip([[-0.7, 0.05], [-1.12, 0.33], [-0.98, 0], [-1.12, -0.33], [-0.7, -0.05]], 0.03), 0x7f9db0)
    .tambah(sirip([[0.2, 0.26], [0, 0.55], [-0.25, 0.2]], 0.03), 0x7f9db0)
    .pasang(sirip([[0, 0], [-0.4, -0.12], [-0.3, 0.1]], 0.03), 0x7f9db0, [0.2, -0.05, 0.3], [0, -0.5, 0])
    .mata(0.13, 0.08, 0.58, 0.13, 0x0d1822, 0xd2ecf4).jadi();
}

function modelKapak() {
  return new Bentuk()
    .tambah(loft([[0.72, 0.05, 0.1, 0.12], [0.55, 0.15, 0.36, 0.05], [0.25, 0.17, 0.72, -0.18], [-0.1, 0.13, 0.62, -0.1], [-0.38, 0.07, 0.22, 0.12], [-0.7, 0.03, 0.09, 0.14]], 50, 26), punggungPerut(0x7390a0, 0xe6f2f5))
    .tambah(sirip([[-0.65, 0.2], [-1.08, 0.48], [-0.95, 0.14], [-1.08, -0.2], [-0.65, 0.08]], 0.03), 0x8fb0bf)
    .tambah(sirip([[0.2, 0.45], [0, 0.82], [-0.2, 0.4]], 0.03), 0x8fb0bf)
    .mata(0.11, 0.22, 0.48, 0.14, 0x101f28, 0xdcf5e2).jadi();
}

const LENGAN = Array.from({ length: 8 }, (_, i) => (i / 8) * TAU + PI / 8);
function modelVampir() {
  const b = new Bentuk()
    .tambah(loft([[1.75, 0.05, 0.05], [1.5, 0.42, 0.4], [0.8, 0.72, 0.66], [0.1, 0.66, 0.62], [-0.3, 0.5, 0.5]]), punggungPerut(0xb33a48, 0x6e1c30))
    .pasang(sirip([[0.3, 0], [0.35, 0.55], [0.05, 0.95], [-0.25, 0.6], [-0.28, 0]], 0.08), 0xc04c55, [0.5, 0.15, 1.15], [0, 0, -1.25])
    .mata(0.52, 0.05, 0.05, 0.22, 0x0e335c, 0x8fd2ff);
  const jala: number[] = [], ix: number[] = [];
  LENGAN.forEach((a, i) => {
    b.tambah(tentakel([[cos(a) * 0.35, sin(a) * 0.35, -0.1], [cos(a) * 0.8, sin(a) * 0.8, -1], [cos(a) * 1.15, sin(a) * 1.15, -1.95], [cos(a) * 1.05, sin(a) * 1.05, -2.7]], 0.13, 0.03), 0xa5323f);
    for (const q of [0, 0.5]) for (const [r, z] of [[0.35, -0.1], [0.8, -1], [1.12, -1.8]]) {
      const w = a + q * (TAU / 8), k = q ? 0.86 : 1; jala.push(cos(w) * r * k, sin(w) * r * k, q ? z * 0.88 : z);
    }
    for (let q = 0; q < 2; q++) for (let k = 0; k < 2; k++) {
      const p = (i * 2 + q) * 3 + k, n = (((i * 2 + q + 1) % 16) * 3) + k; ix.push(p, n, p + 1, n, n + 1, p + 1);
    }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(jala, 3)); g.setIndex(ix); g.computeVertexNormals();
  return b.tambah(g, 0x6b1a2e).jadi();
}

const UMPAN: V3 = [0, 1.35, 2.25];
function modelAngler() {
  const b = new Bentuk()
    .tambah(loft([[1.15, 0.7, 0.55, 0.45], [0.85, 0.95, 0.92, 0.2], [0.2, 1.12, 1.22], [-0.6, 0.85, 0.98], [-1.2, 0.35, 0.5], [-1.55, 0.14, 0.28]], 44, 30),
      (p, n) => campur(0x3a2842, 0x86637f, n.y * 0.5 + 0.45 + sin(p.x * 11) * sin(p.y * 13) * sin(p.z * 9) * 0.25))
    .tambah(bola(0.72, 0.62, 0.25, 24), 0x12080f, [0, 0.05, 1.02])
    .tambah(tentakel([[-0.92, 0.05, 0.6], [-0.75, -0.6, 1.25], [0, -0.78, 1.6], [0.75, -0.6, 1.25], [0.92, 0.05, 0.6]], 0.2, 0.2, 30), 0x6b4c68)
    .tambah(sirip([[-1.45, 0.24], [-2.1, 0.7], [-2.35, 0], [-2.1, -0.7], [-1.45, -0.24]], 0.07), 0x5b4260)
    .tambah(sirip([[-0.6, 0.85], [-1.05, 1.4], [-1.35, 0.4]], 0.07), 0x5b4260).tambah(sirip([[-0.6, -0.85], [-1.05, -1.4], [-1.35, -0.4]], 0.07), 0x5b4260)
    .pasang(sirip([[0.1, 0.2], [-0.55, 0.32], [-0.55, -0.3], [0.1, -0.2]], 0.06), 0x7b5b78, [1.02, -0.15, -0.1], [0, -0.7, 0])
    .mata(0.62, 0.72, 0.85, 0.13, 0x120e1a, 0xe2f2c4)
    .tambah(tentakel([[0, 1.05, 0.6], [0, 1.95, 1], [0, 2.15, 1.75], UMPAN], 0.06, 0.025), 0x9c7894)
    .tambah(bola(0.13, 0.17, 0.13, 12), 0xc9fff0, UMPAN);
  const gigi = new THREE.ConeGeometry(0.055, 0.42, 6);
  for (let i = 0; i < 9; i++) {
    const a = (i / 8 - 0.5) * 2.1, x = sin(a) * 0.82, z = 0.72 + cos(a) * 0.8;
    b.tambah(gigi, 0xf6eed6, [x, -0.45 + abs(a) * 0.22, z], [0.15, 0, a * 0.12]);
    if (i % 2) b.tambah(gigi, 0xf6eed6, [x * 0.8, 0.45 - abs(a) * 0.1, z - 0.2], [PI, 0, 0]);
  }
  return b.jadi();
}

function modelPelikan() {
  return new Bentuk()
    .tambah(loft([[2.9, 0.06, 0.07, 0.32], [2.4, 0.42, 0.16, 0.34], [1.2, 0.5, 0.26, 0.3], [0.2, 0.32, 0.36, 0.05], [-1.5, 0.18, 0.24], [-4, 0.07, 0.1], [-6, 0.02, 0.03]], 80, 22), punggungPerut(0x5f5794, 0x37315f))
    .tambah(loft([[2.75, 0.08, 0.06, 0.12], [2.2, 0.55, 0.5, -0.35], [1.2, 0.68, 0.78, -0.55], [0.3, 0.45, 0.5, -0.3], [-0.2, 0.15, 0.2, -0.05]], 40, 26), (p) => campur(0x40356e, 0x7d6cb4, sin(p.z * 9) * 0.35 + 0.4))
    .mata(0.26, 0.44, 2.55, 0.09, 0x0f0c1a, 0xe9e5ff).jadi();
}

function modelDumbo() {
  const b = new Bentuk()
    .tambah(bola(0.98, 1.12, 0.95, 36), punggungPerut(0xffc9b2, 0xf09a83), [0, 0.35, 0])
    .pasang(sirip([[0.32, 0], [0.42, 0.7], [0.1, 1.35], [-0.28, 1.1], [-0.32, 0]], 0.12).rotateY(1.15), 0xffb49c, [0.75, 0.85, -0.05], [0, 0, -1.05])
    .pasang(bola(0.17, 0.22, 0.09, 16), 0x24141f, [0.36, 0.2, 0.89]).pasang(bola(0.06, 0.07, 0.04, 10), 0xffffff, [0.41, 0.29, 0.97])
    .pasang(bola(0.14, 0.08, 0.04, 12), 0xf0796f, [0.6, -0.06, 0.8], [0, 0.5, 0])
    .tambah(loft([[0, 1.22, 1.22], [0.14, 1.12, 1.12], [0.55, 0.8, 0.8]].reverse(), 14, 32).rotateX(-PI / 2), 0xf3a18b, [0, -0.85, 0]);
  LENGAN.forEach((a) => b.tambah(tentakel([[cos(a) * 0.7, -0.35, sin(a) * 0.7], [cos(a) * 1.15, -0.75, sin(a) * 1.15], [cos(a) * 1.45, -1.05, sin(a) * 1.45], [cos(a) * 1.5, -1.35, sin(a) * 1.5]], 0.2, 0.05), 0xe88f7c));
  return b.jadi();
}

function modelIsopoda() {
  const b = new Bentuk();
  for (let i = 0; i < 9; i++) {
    const z = 0.95 - i * 0.25, w = 0.72 * sin(((i + 2) / 11.5) * PI) + 0.1;
    b.tambah(new THREE.SphereGeometry(1, 26, 9, 0, TAU, 0, PI / 2), punggungPerut(0xefe4ef, 0x8f7fa2), [0, 0, z], [-0.14, 0, 0], [w, w * 0.62, 0.2]);
  }
  b.tambah(bola(0.42, 0.26, 0.28, 22), 0xd3c4d8, [0, 0.1, 1.15])
    .pasang(bola(0.12, 0.09, 0.15, 12), 0x1b2a33, [0.27, 0.2, 1.24], [0, 0.5, 0])
    .pasang(tentakel([[0.14, 0.12, 1.35], [0.42, 0.25, 1.75], [0.85, 0.18, 2.1]], 0.04, 0.012), 0xc4b3cb)
    .pasang(sirip([[0.1, -0.1], [-0.5, -0.24], [-0.62, 0.1], [0, 0.18]], 0.05), 0xa796b3, [0.22, 0.05, -1.25], [0, 0, 1.4]);
  for (let i = 0; i < 7; i++) b.pasang(tentakel([[0.35, 0.04, 0.8 - i * 0.24], [0.85, 0.08, 0.85 - i * 0.27], [1.05, -0.24, 0.85 - i * 0.29]], 0.05, 0.02, 8, 6), 0x9b8aa8, [0, 0, 0]);
  return b.jadi();
}

function modelPaus() {
  const kulit = (p: THREE.Vector3, n: THREE.Vector3) => {
    const kerut = p.z < 5 ? sin(p.z * 3.1 + sin(p.y * 2.2) * 1.4) * 0.14 : 0;
    const gores = p.z > 9 && sin(p.z * 5 + p.y * 7) * sin(p.y * 9 - p.z * 2) > 0.86 ? 0.5 : 0;
    return campur(0x2e4154, 0x6d889d, n.y * 0.4 + 0.42 + kerut + gores);
  };
  return new Bentuk()
    .tambah(loft([[17, 0.3, 0.4, 0.8], [16.6, 1.9, 2.5, 0.6], [15.5, 2.35, 3.1, 0.5], [9, 2.75, 3.4, 0.2], [2, 2.7, 3], [-6, 1.7, 2], [-13, 0.6, 0.95], [-16, 0.28, 0.5]], 110, 44), kulit)
    .tambah(loft([[14.6, 0.1, 0.1, -2.9], [14, 0.4, 0.25, -3], [9, 0.62, 0.4, -3.35], [6, 0.95, 0.5, -3]], 30, 16), 0xb4c4cf)
    .pasang(sirip([[0.6, 0], [2.2, 0.9], [2.4, 3], [1.1, 5], [-0.3, 4.6], [0, 2.4], [-0.6, 0]].map(([z, y]) => [z - y * 0.55, y]), 0.35), 0x3c5468, [0, 0.1, -15.2], [0, 0, -PI / 2])
    .pasang(sirip([[0.9, 0], [0.9, 1.5], [0, 2.9], [-1, 2.6], [-0.9, 0]], 0.3), 0x3c5468, [2.3, -1.9, 5.2], [0, 0, -PI / 2 - 0.55])
    .tambah(sirip([[1.4, 0], [-0.4, 1], [-1.5, 0]], 0.5), 0x4a657b, [0, 2, -6])
    .mata(2.55, -1.6, 7.6, 0.3, 0x0a0f16, 0x9fb1bd).jadi();
}

export const MODEL: Record<IdBiota, DefModel> = {
  ...FAUNA,
  badut: { geo: modelBadut, tempo: 7, gerak: { kepala: 0.6, panjang: 1.6, ekorX: 0.22 } },
  penyu: { geo: modelPenyu, tempo: 1.7, gerak: { kepak: 0.42, kepakMulai: 1.15, kepakLambat: 0.55 } },
  manta: { geo: modelManta, tempo: 1.5, gerak: { kepak: 0.36, kepakMulai: 0.7, kepakLambat: 0.32, kepala: 0, panjang: 5, ekorY: 0.3 } },
  coelacanth: { geo: modelCoelacanth, tempo: 1.9, gerak: { kepala: 2, panjang: 5, ekorX: 0.42 } },
  lentera: { geo: modelLentera, tempo: 6, gerak: { kepala: 0.7, panjang: 1.7, ekorX: 0.2 },
    nyala: [1, -1].flatMap((s) => Array.from({ length: 7 }, (_, i): Nyala => ({ p: [s * (0.17 - i * 0.017), -0.13 + i * 0.012, 0.5 - i * 0.18], warna: 0x4fd8ff, besar: 0.62, kedip: i * 0.6 }))) },
  kapak: { geo: modelKapak, tempo: 4, gerak: { kepala: 0.6, panjang: 1.5, ekorX: 0.14 },
    nyala: [[0.38, -0.72, 0.6], [0.22, -0.9, 0.75], [0.03, -0.82, 0.7], [0.2, -0.98, 1.15]].map(([z, y, b]) => ({ p: [0, y, z] as V3, warna: 0x6bffc0, besar: b })) },
  vampir: { geo: modelVampir, tempo: 1.8, gerak: { kepala: 0.3, panjang: 3, ekorX: 0.2, ekorY: 0.22, kepak: 0.12, kepakMulai: 0.6 },
    nyala: LENGAN.map((a, i): Nyala => ({ p: [cos(a) * 1.05, sin(a) * 1.05, -2.72], warna: 0x3f86ff, besar: 0.8, kedip: i * 1.7 })) },
  angler: { geo: modelAngler, tempo: 2, gerak: { kepala: 0.4, panjang: 2.6, ekorX: 0.3 }, nyala: [{ p: UMPAN, warna: 0x7dffe0, besar: 2, kedip: 0 }] },
  pelikan: { geo: modelPelikan, tempo: 2.4, gerak: { kepala: 0.6, panjang: 6.6, ekorX: 0.9, gelombang: 7 }, nyala: [{ p: [0, 0, -5.9], warna: 0xff5fa4, besar: 1.4, kedip: 0 }] },
  dumbo: { geo: modelDumbo, tempo: 2.1, gerak: { kepak: 0.42, kepakMulai: 0.85, kepakLambat: 0.4 } },
  isopoda: { geo: modelIsopoda, tempo: 5, gerak: { kepak: 0.12, kepakMulai: 0.75, kepakLambat: 5 } },
  paus: { geo: modelPaus, tempo: 1.1, gerak: { kepala: 8, panjang: 24, ekorY: 2.6, gelombang: 2.2 } },
};

let texPendar: THREE.Texture;
export function pendar() {
  if (texPendar) return texPendar;
  const k = document.createElement("canvas"); k.width = k.height = 64;
  const c = k.getContext("2d")!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#fff"); g.addColorStop(0.15, "rgba(255,255,255,.8)"); g.addColorStop(0.45, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)");
  c.fillStyle = g; c.fillRect(0, 0, 64, 64);
  return (texPendar = new THREE.CanvasTexture(k));
}
export const spritePendar = (warna: number, besar: number) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pendar(), color: warna, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
  s.scale.setScalar(besar); return s;
};

/** Skala titik cahaya: tinggi layar dalam piksel dibagi 2 tan(fov/2). */
export const SKALA_TITIK = { value: 600 };
let bahanTitik: THREE.ShaderMaterial;
const titikCahaya = () => (bahanTitik ??= new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uMap: { value: pendar() }, uS: SKALA_TITIK },
  vertexShader: `attribute vec3 warna; attribute vec2 a; uniform float uS; varying vec3 w; void main(){ vec4 v = modelViewMatrix * vec4(position, 1.); float d = max(-v.z, .3);
    w = warna * a.y * smoothstep(125., 60., d); gl_Position = projectionMatrix * v; gl_PointSize = min(a.x * length(modelMatrix[0].xyz) * uS / d, 260.); }`,
  fragmentShader: "uniform sampler2D uMap; varying vec3 w; void main(){ vec3 c = w * texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(c, max(c.r, max(c.g, c.b))); }",
}));

const simpananGeo = new Map<IdBiota, THREE.BufferGeometry>();
const versiRingan = new Map<IdBiota, THREE.BufferGeometry>();
export function geoBiota(id: IdBiota) { let g = simpananGeo.get(id); if (!g) simpananGeo.set(id, (g = MODEL[id].geo())); return g; }
/** Satu ekor biota: mesh, titik cahaya tubuh, dan animasinya. */
export class Tubuh extends THREE.Group {
  private badan: THREE.Mesh; private static jatah = 0;
  /** Dipanggil tiap bingkai: paling banyak satu versi ringan dibuat per bingkai supaya tidak tersendat. */
  static bingkaiBaru() { Tubuh.jatah = 1; }
  jauh(v: boolean) {
    const g = geoBiota(this.jenis); if (!v) { this.badan.geometry = g; return; } if (this.badan.geometry !== g) return;
    let r = versiRingan.get(this.jenis); if (!r) { if (Tubuh.jatah-- <= 0) return; versiRingan.set(this.jenis, (r = ringkas(g, 2200))); } this.badan.geometry = r;
  }
  private bahan: Bahan; private titik: THREE.Points | null = null; fase = Math.random() * TAU; readonly jari: number;
  constructor(readonly jenis: IdBiota) {
    super();
    const d = MODEL[jenis], g = geoBiota(jenis);
    this.bahan = bahan(d.gerak); this.jari = g.boundingSphere!.radius / 1.35;
    this.badan = new THREE.Mesh(g, this.bahan); this.add(this.badan);
    if (d.nyala) {
      const n = d.nyala, c = new THREE.Color(), q = new THREE.BufferGeometry();
      q.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n.flatMap((x) => x.p)), 3).setUsage(THREE.DynamicDrawUsage));
      q.setAttribute("warna", new THREE.BufferAttribute(new Float32Array(n.flatMap((x) => c.set(x.warna).toArray())), 3));
      q.setAttribute("a", new THREE.BufferAttribute(new Float32Array(n.flatMap((x) => [x.besar, 1])), 2).setUsage(THREE.DynamicDrawUsage));
      q.boundingSphere = g.boundingSphere!.clone(); this.titik = new THREE.Points(q, titikCahaya()); this.add(this.titik);
    }
    this.rotation.order = "YXZ";
  }
  gerakkan(dt: number, cepat = 1) {
    const d = MODEL[this.jenis];
    this.fase += dt * d.tempo * cepat; this.bahan.fase.value = this.fase;
    if (!this.titik) return;
    const p = this.titik.geometry.attributes.position, a = this.titik.geometry.attributes.a;
    d.nyala!.forEach((n, i) => { geser(d.gerak, this.fase, SEMENTARA.set(...n.p)); p.setXYZ(i, SEMENTARA.x, SEMENTARA.y, SEMENTARA.z); a.setY(i, n.kedip === undefined ? 1 : 0.68 + 0.32 * sin(this.fase * 0.8 - n.kedip)); });
    p.needsUpdate = a.needsUpdate = true;
  }
}
const SEMENTARA = new THREE.Vector3();

// ---------- benda ----------
/** Karang meja bertingkat, karang otak, dan karang tabung: tiga bentuk supaya terumbu tidak seragam. */
/** Lempeng karang meja: tepi bergelombang, permukaan berbukit halus, bawahnya mengerucut. */
function lempeng(r: number, tebal: number, seg: number, cekung = 0.09, ombak = 0.05) {
  const g = new THREE.LatheGeometry([[0, -tebal * 0.9], [r * 0.5, -tebal * 0.7], [r * 0.93, -tebal * 0.12], [r, tebal * 0.12], [r * 0.95, tebal * 0.4], [r * 0.66, tebal * 0.46], [r * 0.33, tebal * 0.5], [0, tebal * 0.5]].map(([a, b]) => new THREE.Vector2(a, b)), seg), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), q = Math.hypot(x, z), k = (q / r) ** 2; p.setXYZ(i, x * (1 + sin(a * 7) * ombak * k), p.getY(i) + q * cekung + (sin(a * 5 + q * 4) * 0.045 + sin(a * 3 + 1) * 0.03) * k, z * (1 + sin(a * 9) * ombak * k)); }
  g.computeVertexNormals(); return g;
}
export function modelKarangMeja() { const g = karangMeja(54), m = karangMeja(18); g.userData.ringan = [m, ringkas(m, 190)]; return g; }
function karangMeja(seg: number) {
  const b = new Bentuk();
  for (const [x, z, y, r] of [[0, 0, 1.7, 1.9], [1.3, 0.8, 1.05, 1.2], [-1.1, 0.9, 0.75, 0.95]])
    b.tambah(new THREE.CylinderGeometry(r * 0.16, r * 0.3, y, seg > 30 ? 16 : 8), 0x6d5a78, [x, y / 2, z]).tambah(lempeng(r, 0.26, seg), (q, n) => (n.y > 0.4 ? campur(0x5a86d8, 0xd6ecff, Math.hypot(q.x - x, q.z - z) / r - 0.15 + sin(q.x * 13) * sin(q.z * 13) * 0.2) : 0x3c4a78), [x, y, z]);
  return b.jadi();
}
export function modelKarangOtak() {
  const g = new THREE.SphereGeometry(1.4, 46, 26, 0, TAU, 0, PI * 0.6), p = g.attributes.position, v = new THREE.Vector3();
  const alur = (x: number, y: number, z: number) => sin(x * 7 + sin(z * 6 + y * 3) * 1.8) * cos(z * 5 + sin(x * 5) * 1.2);
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).multiplyScalar(1 + alur(p.getX(i), p.getY(i), p.getZ(i)) * 0.035); p.setXYZ(i, v.x, v.y * 0.78, v.z); } g.computeVertexNormals();
  return new Bentuk().tambah(g, (q) => (alur(q.x, q.y / 0.78, q.z) > 0 ? 0xf2d27a : 0x6f8c3c), [0, 0.25, 0]).jadi();
}
export function modelKarangTabung() {
  const b = new Bentuk();
  for (let i = 0; i < 15; i++) { const a = i * 2.4, r = Math.sqrt(i / 15) * 0.95, h = 1.5 - r * 0.6 + ((i * 5) % 4) * 0.16, x = cos(a) * r, z = sin(a) * r; b.tambah(tentakel([[x * 0.5, 0, z * 0.5], [x, h * 0.5, z], [x * 1.35, h, z * 1.35]], 0.12, 0.17, 5, 8), (q) => campur(0x9c2f6c, 0xffa3d0, q.y / 1.9)).tambah(bola(0.17, 0.07, 0.17, 8), 0xffe89a, [x * 1.35, h, z * 1.35]); }
  return b.jadi();
}
/** Cerobong air panas di dasar laut. */
export function modelCerobong() {
  const b = new Bentuk();
  for (const [x, z, h, r] of [[0, 0, 7.5, 1.1], [2.1, 0.8, 4.8, 0.85], [-1.7, 1.2, 3.6, 0.75], [0.5, -2, 5.6, 0.8]]) {
    const g = new THREE.CylinderGeometry(r * 0.36, r, h, 16, 14, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + sin(a * 3 + y * 2.3) * 0.17 + sin(a * 5 - y * 3.7) * 0.12; p.setXYZ(i, p.getX(i) * k + sin(y * 0.9 + x) * 0.18, y, p.getZ(i) * k + cos(y * 0.7) * 0.15); } g.computeVertexNormals();
    b.tambah(g, (q) => { const m = sin(q.x * 6 + q.y * 3) * sin(q.z * 7 - q.y * 4); return m > 0.45 ? 0xd98a3a : m < -0.55 ? 0xe8d9a8 : campur(0x2e2a2c, 0x6a5a50, q.y / 7); }, [x, h / 2 - 0.3, z]);
  }
  for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 1.6 + (i % 5) * 0.45; b.tambah(new THREE.IcosahedronGeometry(0.35 + (i % 4) * 0.16, 1), i % 3 ? 0x4a4042 : 0xb87434, [cos(a) * r, 0.1, sin(a) * r]); }
  return b.jadi();
}
export function modelKarang(rinci = true) { const g = karang(rinci, true); if (!rinci) { const m = karang(false, false); g.userData.ringan = [m, ringkas(m, 260)]; } return g; }
/** rinci = cabang lebih banyak. halus = permukaannya lebih bulat, untuk dilihat dari dekat. */
function karang(rinci: boolean, halus: boolean) {
  const b = new Bentuk();
  const cab = (x: number, y: number, z: number, a: number, t: number, p: number, r: number, w: number) => {
    const u: V3 = [x + sin(t) * cos(a) * p, y + cos(t) * p, z + sin(t) * sin(a) * p];
    b.tambah(tentakel([[x, y, z], [(x + u[0]) / 2, (y + u[1]) / 2 - 0.03, (z + u[2]) / 2], u], r, r * 0.72, 2, halus ? 8 : 4), (q) => campur(w, 0xffe6d4, (q.y - 1.6) * 0.5));
    if (p > (rinci ? 0.55 : 0.75)) for (let i = 0; i < 3; i++) cab(...u, a + i * 2.1 + 0.5, t * 0.5 + 0.42, p * 0.72, r * 0.72, w);
    else b.tambah(bola(r * 0.9, r * 0.9, r * 0.9, halus ? 8 : 4), 0xffe9da, u);
  };
  cab(0, 0, 0, 0, 0.05, 1.15, 0.22, 0xff6f5e);
  b.tambah(bola(1.25, 0.95, 1.25, halus ? 52 : 20), (p) => (sin(p.x * 9 + sin(p.z * 7) * 1.6) > 0.1 ? 0xffd06a : 0xb9782c), [2.2, 0.35, 0.5])
    .tambah(new THREE.CylinderGeometry(0.2, 0.4, 1.5, 12), 0x3f8a78, [-1.9, 0.7, 0.4]).tambah(lempeng(1.75, 0.42, halus ? 44 : 14, 0.05, 0.04), (_, n) => (n.y > 0.5 ? 0x9af0c4 : 0x3f8a78), [-1.9, 1.6, 0.4])
    .tambah(lempeng(1.15, 0.34, halus ? 36 : 12, 0.05, 0.04), (_, n) => (n.y > 0.5 ? 0xb3f5d2 : 0x3f8a78), [-1.2, 1.05, 1.6]);
  return b.jadi();
}
export function modelAnemon() {
  const b = new Bentuk().tambah(new THREE.CylinderGeometry(1.7, 1.25, 1, 32), 0x8c4688, [0, 0.4, 0]);
  for (let i = 0; i < 90; i++) {
    const r = Math.sqrt(i / 90) * 1.7, a = i * 2.39996, m = 0.3 + r * 0.42, h = 1.7 - r * 0.42;
    const ujung: V3 = [cos(a) * (r + m), 0.8 + h, sin(a) * (r + m)];
    b.tambah(tentakel([[cos(a) * r, 0.75, sin(a) * r], [cos(a) * (r + m * 0.35), 0.8 + h * 0.55, sin(a) * (r + m * 0.35)], ujung], 0.13, 0.09, 6, 7), i % 2 ? 0xf08fb8 : 0xd7689f)
      .tambah(bola(0.14, 0.14, 0.14, 8), 0xfff0c4, ujung);
  }
  return b.jadi();
}
export function modelSpons(rinci = true) { const g = spons(24); if (!rinci) { const m = spons(9); g.userData.ringan = [m, ringkas(m, 150)]; } return g; }
function spons(seg: number) {
  const b = new Bentuk();
  for (const [x, z, h, r] of [[0, 0, 3.4, 0.5], [0.95, 0.35, 2.3, 0.42], [-0.8, 0.5, 2.7, 0.44], [0.15, -0.95, 1.9, 0.4], [-0.5, -0.7, 1.4, 0.32]]) {
    const p = [[r * 0.65, 0], [r * 0.85, h * 0.4], [r * 1.05, h * 0.85], [r, h], [r * 0.72, h], [r * 0.6, h * 0.55]].map(([a, c]) => new THREE.Vector2(a, c));
    b.tambah(new THREE.LatheGeometry(p, seg), (q) => (sin(q.y * 11) * sin(q.x * 13 + q.z * 9) > 0.55 ? 0x5d3fa0 : campur(0x7a58c4, 0xcbb2ff, q.y / 3.6)), [x, 0, z]);
  }
  return b.jadi();
}
export function modelRangka() {
  const tulang = (p: THREE.Vector3) => campur(0xb3a888, 0xf3ecd6, sin(p.x * 4 + p.z * 3) * 0.25 + 0.7);
  const b = new Bentuk();
  for (let i = 0; i < 22; i++) {
    const z = 5 - i * 0.95, r = 0.5 * (1 - i / 30), y = 1.4 - Math.max(0, i - 8) * 0.085;
    b.tambah(bola(r, r, 0.36, 12), tulang, [0, y, z]).tambah(sirip([[0.2, 0], [0.05, r * 2.3], [-0.25, r * 2.2], [-0.2, 0]], 0.12), tulang, [0, y, z]);
  }
  for (let i = 0; i < 10; i++) {
    const z = 4 - i * 1.02, k = 1 - abs(i - 3.5) * 0.09;
    b.pasang(tentakel([[0.3, 1.5, z], [2.2 * k, 2.7 * k, z - 0.3], [3 * k, 1.2, z - 0.7], [2.3 * k, -0.4, z - 0.9]], 0.2, 0.1, 18, 8), tulang, [0, 0, 0]);
  }
  b.tambah(loft([[13, 0.25, 0.2, 0.2], [10, 0.8, 0.4, 0.4], [7.5, 1.75, 0.9, 1], [6, 1.6, 1.5, 1.5], [5.2, 0.6, 0.8, 1.4]], 40, 24), tulang)
    .pasang(bola(0.42, 0.36, 0.5, 14), 0x1c1a18, [1.4, 1.2, 6.7])
    .pasang(tentakel([[1.7, 0, 6], [1.3, -0.1, 9], [0.4, 0, 13.2]], 0.28, 0.12), tulang, [0, 0, 0]);
  // cacing dan alga tulang
  for (let i = 0; i < 70; i++) { const z = 5 - (i / 70) * 15, x = sin(i * 9.1) * 0.35; b.tambah(tentakel([[x, 1.75, z], [x + 0.06, 2.15, z + 0.1], [x + sin(i) * 0.18, 2.5, z]], 0.035, 0.05, 4, 5), 0xe0565c); }
  return b.jadi();
}
export function modelGorgon(warna = 0xe0584c) { const g = gorgon(warna, false); g.userData.ringan = [g, gorgon(warna, true)]; return g; }
/** pipih = tiap ranting cukup satu pita, untuk dilihat dari jauh. */
function gorgon(warna: number, pipih: boolean) {
  const b = new Bentuk();
  const cab = (x: number, y: number, a: number, p: number, r: number) => {
    const x2 = x + sin(a) * p, y2 = y + cos(a) * p;
    if (pipih) {
      const l = r * 1.15, c = cos(a), s = sin(a), g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([x - c * l, y + s * l, 0, x + c * l, y - s * l, 0, x2 + c * l * 0.8, y2 - s * l * 0.8, 0, x2 - c * l * 0.8, y2 + s * l * 0.8, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); b.tambah(g, warna);
    } else b.tambah(tentakel([[x, y, 0], [(x + x2) / 2, (y + y2) / 2, 0.02], [x2, y2, 0]], r, r * 0.7, 1, 3), warna);
    if (p > 0.32) { cab(x2, y2, a - 0.42, p * 0.79, r * 0.72); cab(x2, y2, a + 0.38, p * 0.77, r * 0.72); }
  };
  cab(0, 0, 0, 0.95, 0.13); return b.jadi();
}
/** Daun pipih melengkung, bukan kerucut, jadi tampak lentur. */
export function modelLamun() { const g = lamun(6, 11, 1); g.userData.ringan = [lamun(3, 9, 1.2), lamun(2, 5, 2)]; return g; }
function lamun(N: number, helai: number, lebar: number) {
  const b = new Bentuk();
  for (let i = 0; i < helai; i++) {
    const a = i * 2.4, r = 0.1 * Math.sqrt(i) * 1.5, h = 1.05 + ((i * 7) % 5) * 0.2, l = 0.25 + ((i * 3) % 4) * 0.12, p: number[] = [], idx: number[] = [];
    for (let k = 0; k <= N; k++) { const u = k / N, w = 0.062 * lebar * Math.sqrt(Math.max(0.02, 1 - u ** 3)) * (0.75 + u * 0.4), y = h * (u - u * u * l * 0.35), z = l * u * u; p.push(-w, y, z, w, y, z); if (k < N) { const q = k * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals();
    const tua = (i * 5) % 7 === 0; b.tambah(g, (q) => (tua ? campur(0x4b7a3e, 0xc9b35a, q.y / 1.5) : campur(0x2c7a4e, 0xa2dc6e, q.y / 1.6)), [cos(a) * r, 0, sin(a) * r], [0, a, 0]);
  }
  return b.jadi();
}
/** Batu dengan lekuk halus, retakan, dan lumut di bagian atasnya. */
/** Bentuk batu saja, untuk ditambahkan ke model lain. */
export const bentukBatu = () => {
  const g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position, v = new THREE.Vector3();
  const lekuk = (x: number, y: number, z: number) => sin(x * 2.1 + 1.3) * cos(z * 2.4 + y) * 0.17 + sin(y * 3.7 + z * 2.9) * 0.08 + abs(sin(x * 4.3 + z * 3.1 + sin(y * 5))) * 0.07 - 0.04;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + lekuk(v.x, v.y, v.z)); p.setXYZ(i, v.x * 1.1, v.y * 0.68, v.z * 0.92); } g.computeVertexNormals(); return g;
};
export const modelBatu = () => {
  return new Bentuk().tambah(bentukBatu(), (q, n) => { const r = sin(q.x * 9 + q.y * 7) * sin(q.z * 8 - q.y * 5), b = campur(0x4c5a62, 0x8b9890, n.y * 0.45 + 0.4 + r * 0.18); return n.y > 0.45 + r * 0.25 ? b.lerp(campur(0x5f7f4a, 0xa85f7c, r * 0.8), 0.55) : b; }).jadi();
};
export function modelSponsKaca() {
  const b = new Bentuk();
  for (const [x, z, h] of [[0, 0, 2.2], [0.8, 0.3, 1.5], [-0.6, 0.6, 1.2]]) b.tambah(new THREE.LatheGeometry([[0.07, 0], [0.09, h * 0.4], [0.42, h * 0.65], [0.5, h], [0.42, h]].map(([a, c]) => new THREE.Vector2(a, c)), 16), 0xcfe6ea, [x, 0, z]);
  return b.jadi();
}
export function modelPenaLaut() {
  const b = new Bentuk().tambah(tentakel([[0, 0, 0], [0.05, 1.2, 0], [0.25, 2.4, 0]], 0.09, 0.03, 5, 5), 0xffb37a);
  for (let i = 0; i < 11; i++) b.pasang(new THREE.ConeGeometry(0.1, 0.55 - i * 0.03, 3, 1, true).translate(0, 0.27, 0), 0xff8a6a, [0.05, 0.75 + i * 0.14, 0], [0, 0, -0.95]);
  return b.jadi();
}
export const modelIkanKecil = (atas: number, bawah: number) => new Bentuk()
  .tambah(loft([[0.4, 0.02, 0.03], [0.2, 0.08, 0.16], [-0.15, 0.06, 0.12], [-0.36, 0.02, 0.03]], 7, 7), punggungPerut(atas, bawah))
  .tambah(sirip([[-0.32, 0], [-0.58, 0.17], [-0.5, 0], [-0.58, -0.17]], 0.015), atas).jadi();

// ---------- kapal ----------
export function buatStasiun() {
  const g = new THREE.Group();
  const b = new Bentuk()
    .tambah(bola(5, 3, 5, 48), (p, n) => (abs(p.y + 0.5) < 0.25 ? 0xffb52e : campur(0x7fb0b3, 0xf0f8f1, n.y * 0.5 + 0.6)))
    .tambah(new THREE.TorusGeometry(5.1, 0.4, 14, 56), 0xe8553f, [0, -0.9, 0], [PI / 2, 0, 0])
    .tambah(new THREE.CylinderGeometry(1.6, 1.9, 1.6, 28), 0x3f6d78, [0, -3.2, 0]).tambah(tentakel([[0, 2.8, 0], [0, 5, 0], [0, 7, 0]], 0.12, 0.12), 0x4d7580).tambah(bola(1.3, 1, 1.3, 24), 0xe8553f, [0, 7.4, 0]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; b.tambah(new THREE.TorusGeometry(0.72, 0.14, 10, 26), 0x3f6d78, [sin(a) * 4.7, 0.65, cos(a) * 4.7], [0, a, 0]); }
  g.add(new THREE.Mesh(b.jadi(), bahan({ kasar: 0.03, kilap: 1.1 })));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU, j = new THREE.Mesh(new THREE.CircleGeometry(0.68, 24), new THREE.MeshBasicMaterial({ color: 0xffd27a, fog: true }));
    j.position.set(sin(a) * 4.98, 0.65, cos(a) * 4.98); j.rotation.y = a; g.add(j);
    const s = spritePendar(0xffb54a, 3); s.position.set(sin(a) * 5.2, 0.65, cos(a) * 5.2); g.add(s);
  }
  const m = spritePendar(0x7dffe0, 5); m.position.y = -4.4; g.add(m);
 
  return g;
}

export function modelAnemonKecil() {
  const b = new Bentuk().tambah(new THREE.CylinderGeometry(0.5, 0.4, 0.4, 10, 1, true), 0x9a6b8c, [0, 0.2, 0]);
  for (let i = 0; i < 26; i++) { const r = Math.sqrt(i / 26) * 0.52, a = i * 2.39996; b.tambah(new THREE.ConeGeometry(0.075, 0.85 - r * 0.45, 4, 1, true).translate(0, 0.4, 0), (p) => campur(0xb0647f, 0xffe2e8, (p.y - 0.35) * 1.5), [cos(a) * r, 0.35, sin(a) * r], [sin(a) * r * 1.3, 0, -cos(a) * r * 1.3]); }
  return b.jadi();
}
export function modelLiliLaut() {
  const b = new Bentuk().tambah(new THREE.CylinderGeometry(0.06, 0.09, 0.5, 5), 0x6b4a3a, [0, 0.2, 0]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, m = i % 2 ? 1 : 0.7; b.tambah(tentakel([[0, 0.4, 0], [cos(a) * 0.55 * m, 1, sin(a) * 0.55 * m], [cos(a) * 1.05 * m, 1.35, sin(a) * 1.05 * m], [cos(a) * 1.1 * m, 1.75, sin(a) * 1.1 * m]], 0.075, 0.03, 6, 3), i % 2 ? 0xf0563c : 0xffa94a); }
  return b.jadi();
}
export function modelBintang() {
  const b = new Bentuk().tambah(bola(0.3, 0.14, 0.3, 8), 0xf0703c, [0, 0.1, 0]);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; b.tambah(tentakel([[0, 0.12, 0], [cos(a) * 0.5, 0.12, sin(a) * 0.5], [cos(a + 0.12) * 1, 0.05, sin(a + 0.12)]], 0.19, 0.05, 4, 5), (p) => campur(0xe8552c, 0xffc07a, sin(p.x * 14) * sin(p.z * 14) * 0.6 + 0.25)); }
  return b.jadi();
}
export function modelPlastik() {
  const g = new THREE.SphereGeometry(1, 26, 18), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = y < 0 ? 1 - y * -0.35 : 1; const w = 1 + sin(a * 7 + y * 4) * 0.09 + sin(a * 3 - y * 7) * 0.08; p.setXYZ(i, x * w * k, y * 1.25, z * w * k * 0.7); }
  g.computeVertexNormals();
  return new Bentuk().tambah(g, (q) => (abs(q.y - 0.1) < 0.24 && q.z > 0 ? 0xe8443c : campur(0xcfe4ea, 0xffffff, q.y + 0.5)))
    .pasang(tentakel([[0.2, -1, 0], [0.45, -1.7, 0.1], [0.75, -1.5, 0], [0.6, -0.9, 0]], 0.09, 0.09, 12, 5), 0xf0f6f8, [0, 0, 0]).jadi();
}
/** Senja, kapal selam lama Nenek: berkarat dan sudah ditumbuhi. */
export function modelKapalTua() {
  const karat = (p: THREE.Vector3, n: THREE.Vector3) => { const k = sin(p.x * 3.1 + p.z * 2.3) * sin(p.y * 4.7 - p.z * 1.9); return k > 0.35 ? 0x9a5430 : abs(p.y + 0.2) < 0.16 ? 0xc9b78a : campur(0x2f5f63, 0x5c9490, n.y * 0.5 + 0.5); };
  const b = new Bentuk()
    .tambah(loft([[3.1, 0.7, 0.7], [2.7, 1.4, 1.35], [1, 1.7, 1.6], [-1.5, 1.6, 1.5], [-3.2, 0.9, 0.85], [-4, 0.3, 0.3]], 60, 40), karat, [0, 1.4, 0])
    .tambah(new THREE.TorusGeometry(1.15, 0.17, 10, 34), 0x7b4a28, [0, 1.4, 2.85]).tambah(bola(1.02, 1.02, 0.35, 24), 0x0c2027, [0, 1.4, 2.8])
    .tambah(loft([[0.9, 0.1, 0.1], [0.7, 0.55, 0.6], [-0.9, 0.55, 0.6], [-1.3, 0.1, 0.1]], 20, 18), karat, [0, 3.1, -0.3]).tambah(tentakel([[0, 3.6, -0.6], [0.2, 4.6, -0.7], [0.9, 5, -0.6]], 0.08, 0.05), 0x7b4a28)
    .tambah(new THREE.TorusGeometry(1.05, 0.14, 8, 30, 4.6), 0x7b4a28, [0, 1.4, -4.1]).tambah(sirip([[-2, 0], [-3.2, 1.6], [-4.1, 1.5], [-3.8, 0]], 0.12), 0x9a5430, [0, 2, 0]);
  for (const z of [1.2, -0.2, -1.6]) b.pasang(new THREE.TorusGeometry(0.36, 0.09, 8, 22), 0xc9b78a, [1.63, 1.75, z], [0, PI / 2, 0.24]).pasang(bola(0.06, 0.33, 0.33, 12), 0x0c2027, [1.61, 1.75, z]);
  for (let i = 0; i < 44; i++) { const a = i * 2.4, z = 2.4 - (i / 44) * 5.6, r = 1.55 - abs(z) * 0.09; b.tambah(bola(0.13 + (i % 4) * 0.05, 0.16, 0.13, 7), i % 3 ? 0xcfc4a4 : 0xe08a70, [cos(a) * r, 1.4 + abs(sin(a)) * r * 0.95, z]); }
  return b.jadi();
}
/** Potongan rangka paus yang makin lengkap: 0 ruas tulang, 1 tulang bercacing, 2 tulang rusuk. */
export function modelJejak(ke: number) {
  const tulang = (p: THREE.Vector3) => campur(0xb3a888, 0xf3ecd6, sin(p.x * 4 + p.z * 3) * 0.25 + 0.7), b = new Bentuk();
  for (let i = 0; i < (ke === 1 ? 6 : 4); i++) {
    const a = i * 2.1 + ke, r = 0.5 + i * 0.55, x = cos(a) * r, z = sin(a) * r;
    b.tambah(bola(0.55, 0.5, 0.42, 14), tulang, [x, 0.4, z], [0, a, 0.3 * i]).tambah(sirip([[0.2, 0], [0.05, 1.1], [-0.25, 1], [-0.2, 0]], 0.12), tulang, [x, 0.55, z], [0.4 - i * 0.2, a, 0.5 - i * 0.3]);
    if (ke === 1) for (let j = 0; j < 9; j++) { const q = j * 0.7; b.tambah(tentakel([[x + cos(q) * 0.3, 0.7, z + sin(q) * 0.3], [x + cos(q) * 0.42, 1.15, z + sin(q) * 0.42], [x + cos(q) * 0.62, 1.5, z + sin(q) * 0.55]], 0.03, 0.07, 5, 5), 0xf0505c); }
  }
  if (ke === 2) for (let i = 0; i < 5; i++) b.tambah(tentakel([[-2.2 + i, 0, -1.6], [-2.3 + i, 2.6, -1.1], [-2 + i, 3.2, 0.6], [-1.7 + i, 1.8, 1.9]], 0.2, 0.09, 16, 7), tulang);
  return b.jadi();
}
