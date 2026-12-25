// Nelayan pemancing di permukaan laut: jukung bercadik, orangnya, dan tali pancing dengan umpan di dalam air.
import * as THREE from "three";
import { Bentuk, WAKTU, bahan, bola, campur, loft, tentakel, type V3, type Warna } from "./bentuk";
import type { Dunia } from "./dunia";
import { tinggi } from "./dunia";
import { modelIkanKecil } from "./model";
import { busa, keliling, ombak, tembusAir } from "./permukaan";
import { jarakBangkai, LETAK } from "./letak-bangkai";

const { sin, cos, abs, max, min, hypot, PI } = Math;
/** x, z, arah haluan, panjang tali di dalam air. */
const TEMPAT: [number, number, number, number][] = [[-66, 12, 0.7, 9], [-150, -72, 2.3, 8], [-196, 92, 4.1, 8], [-372, -92, 1.2, 9], [-452, 62, 5.2, 10], [-68, 205, 3.4, 9], [98, -192, 0.3, 11], [226, 206, 2.7, 10]];
const UJUNG: V3 = [4.15, 3.05, 0.5], S = 1.4; // ujung joran, dan besar perahunya di dunia

const lambungY = (s: number) => ({ lunas: -0.55 + abs(s) ** 4 * 0.95, bibir: 0.5 + abs(s) ** 3 * 0.85, lebar: 0.72 * max(0, 1 - abs(s) ** 3.2) ** 0.75 + 0.03 });
function lambung() {
  const N = 44, M = 16, p: number[] = [], idx: number[] = [];
  for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) { const s = (i / N) * 2 - 1, v = (j / M) * 2 - 1, b = lambungY(s); p.push(Math.sign(v) * abs(v) ** 0.62 * b.lebar, b.lunas + (b.bibir - b.lunas) * abs(v) ** 2, s * 4.7); }
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, c = a + M + 1; idx.push(a, a + 1, c, a + 1, c + 1, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function modelJukung() {
  const kayu: Warna = (p) => campur(0x8a5a30, 0xc08a50, sin(p.z * 5 + p.x * 9) * 0.5 + 0.5), bambu: Warna = (p) => (abs(((p.z + 40) % 0.62) - 0.31) < 0.035 ? 0x9a7a2c : 0xecc964), kulit = 0xa8683f, b = new Bentuk();
  b.tambah(lambung(), (p) => { const t = lambungY(p.z / 4.7).bibir - p.y; return t < 0.1 ? 0xffc53d : t < 0.34 ? 0xe0472f : p.y > -0.02 ? 0xf7f1e4 : campur(0x9c2f22, 0xd8553a, (p.y + 0.55) * 1.8); });
  const tepi: V3[] = Array.from({ length: 25 }, (_, i) => { const s = (i / 24) * 1.96 - 0.98, h = lambungY(s); return [h.lebar, h.bibir, s * 4.7]; }); b.pasang(tentakel(tepi, 0.05, 0.05, 50, 7), 0x7b4524);
  for (const z of [-3, -1.55, -0.1, 1.5, 3]) { const h = lambungY(z / 4.7); b.tambah(new THREE.BoxGeometry(h.lebar * 1.9, 0.07, 0.42), kayu, [0, 0.32, z]); }
  b.tambah(new THREE.BoxGeometry(0.9, 0.05, 6.4), kayu, [0, -0.12, 0]);
  // cadik: dua lengan melengkung dan bambu pelampung di kiri dan kanan
  for (const z of [-1.7, 1.9]) b.pasang(tentakel([[0, 0.6, z], [1.1, 0.95, z], [2.2, 0.7, z], [2.75, 0.12, z]], 0.075, 0.06, 26, 8), 0x9a6034);
  b.pasang(tentakel([[2.8, 0.16, -3.5], [2.8, -0.03, -2.6], [2.8, -0.06, 0], [2.8, -0.03, 2.7], [2.75, 0.4, 3.9]], 0.15, 0.11, 60, 12), bambu);
  for (const z of [-1.7, 1.9]) b.pasang(new THREE.TorusGeometry(0.17, 0.04, 6, 14), 0x3d2c20, [2.8, 0, z]);
  // mata di haluan, khas jukung Bali
  b.pasang(new THREE.CylinderGeometry(0.17, 0.17, 0.04, 20), 0xffffff, [0.42, 0.6, 3.72], [0, 0.28, PI / 2]).pasang(new THREE.CylinderGeometry(0.09, 0.09, 0.05, 16), 0x10161f, [0.435, 0.6, 3.73], [0, 0.28, PI / 2]);
  // mesin tempel dan baling-baling
  b.tambah(new THREE.BoxGeometry(0.42, 0.42, 0.55), 0x2c3a44, [0, 1.12, -4.35]).tambah(new THREE.CylinderGeometry(0.06, 0.06, 1.7, 8), 0x55646e, [0, 0.15, -4.75], [0.25, 0, 0]).tambah(bola(0.09, 0.09, 0.2, 10), 0x55646e, [0, -0.7, -4.98]);
  for (let i = 0; i < 3; i++) b.tambah(bola(0.09, 0.24, 0.025, 10), 0xd9a441, [sin(i * 2.094) * 0.2, -0.7 + cos(i * 2.094) * 0.2, -5.2], [0, 0.4, -i * 2.094]);
  // bendera, lampu, keranjang ikan
  b.tambah(new THREE.CylinderGeometry(0.025, 0.03, 1.9, 7), 0xe8eef0, [0, 1.6, -3.4]).tambah(new THREE.BoxGeometry(0.02, 0.26, 0.8), 0xff2a1c, [0, 2.4, -3.82]).tambah(new THREE.BoxGeometry(0.02, 0.26, 0.8), 0xffffff, [0, 2.14, -3.82]);
  b.tambah(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 7), 0x7b4524, [0, 1.1, 3.1]).tambah(bola(0.15, 0.2, 0.15, 14), 0xffe08a, [0, 1.95, 3.1]).tambah(new THREE.ConeGeometry(0.2, 0.16, 14), 0x2c3a44, [0, 2.2, 3.1]);
  b.tambah(new THREE.CylinderGeometry(0.36, 0.28, 0.46, 18, 1, true), (p) => (abs((p.y * 14) % 1) < 0.4 ? 0xb98544 : 0x8d6230), [0, 0.6, 1.5]);
  for (const [x, z, a] of [[-0.1, 1.45, 0.5], [0.12, 1.6, -0.6], [0, 1.4, 1.4]]) b.tambah(loft([[0.42, 0.02, 0.03], [0.2, 0.07, 0.13], [-0.15, 0.05, 0.1], [-0.34, 0.015, 0.03], [-0.5, 0.015, 0.14]], 12, 9), 0x8fd0dc, [x, 0.86, z], [0.5, a, 0], 0.8);
  // pemancing: duduk menghadap ke samping, bercaping
  const bj = 0xfff3dc, cl = 0x2a3440, z = -0.1;
  b.tambah(bola(0.3, 0.44, 0.27, 20), bj, [0, 0.95, z], [0, 0, -0.12]).tambah(bola(0.29, 0.2, 0.3, 16), cl, [0, 0.52, z]).tambah(bola(0.19, 0.22, 0.19, 20), kulit, [0.08, 1.53, z]).tambah(bola(0.05, 0.04, 0.05, 8), kulit, [0.27, 1.5, z]);
  for (const s of [-1, 1]) b.tambah(tentakel([[0.05, 0.5, z + s * 0.15], [0.5, 0.62, z + s * 0.2], [0.56, 0.15, z + s * 0.2]], 0.13, 0.09, 14, 9), cl).tambah(tentakel([[0.05, 1.22, z + s * 0.27], [0.35, 0.95, z + s * 0.3], [0.66, 1.08, z + s * 0.08 + 0.05]], 0.09, 0.065, 14, 8), (p) => (p.x < 0.25 ? bj : kulit)).tambah(bola(0.08, 0.08, 0.08, 10), kulit, [0.7, 1.1, z + s * 0.07 + 0.05]);
  b.tambah(new THREE.ConeGeometry(0.58, 0.34, 28, 1, true), (p) => campur(0xcaa152, 0xf3dc9a, sin(hypot(p.x, p.z) * 60) * 0.5 + 0.5), [0.06, 1.84, z], [0, 0, -0.1]);
  b.tambah(tentakel([[0.3, 0.92, z], [1.4, 1.6, 0.12], [3, 2.62, 0.35], UJUNG], 0.045, 0.014, 30, 7), (p) => (p.x < 0.75 ? 0x2c3a44 : 0xb5522c));
  return b.jadi();
}
/** Umpan: timah, kait, dan udang kecil. */
const modelUmpan = () => new Bentuk().tambah(bola(0.09, 0.16, 0.09, 12), 0x7d8b92, [0, 0.75, 0]).tambah(tentakel([[0, 0.6, 0], [0, 0, 0], [0.02, -0.3, 0.1], [0, -0.42, 0.28], [0, -0.25, 0.42], [0, -0.1, 0.4]], 0.035, 0.02, 26, 7), 0xdfe8ec)
  .tambah(tentakel([[0, 0.12, 0.05], [0, -0.12, 0.02], [0, -0.36, 0.14], [0, -0.4, 0.36]], 0.13, 0.05, 20, 10), (p) => (sin(p.y * 40) > 0.6 ? 0xffd2b8 : 0xf58a66)).jadi();

export class Nelayan {
  readonly isi: { g: THREE.Group; tali: THREE.Group; umpan: THREE.Mesh; benang: THREE.Mesh; x: number; z: number; a: number; dalam: number; p: number }[] = [];
  constructor(private dunia: Dunia) {
    const geo = modelJukung(), kulit = tembusAir(bahan({ kasar: 0.3, kilap: 0.5 })), geoUmpan = modelUmpan(), matUmpan = bahan({ kilap: 0.9 }), geoBenang = new THREE.CylinderGeometry(0.022, 0.022, 1, 5).translate(0, -0.5, 0), matBenang = tembusAir(new THREE.MeshBasicMaterial({ color: 0xeafcff, transparent: true, opacity: 0.75 }));
    const cadik = (s: number) => keliling(-3.2, 3.2, () => 0.13, 14).map(([x, z]): [number, number] => [x + s * 2.8, z]), buih = busa([keliling(-4, 4, (z) => lambungY(z / 4.7).lebar * 0.82), cadik(1), cadik(-1)], 0.75);
    const apung = new Bentuk().tambah(bola(0.17, 0.2, 0.17, 16), (p) => (p.y > 0 ? 0xe8402c : 0xffffff)).tambah(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), 0xffc53d).jadi(), ikan = [modelIkanKecil(0xffb52e, 0xfff0a8), modelIkanKecil(0x2f8fd0, 0xd8f6ff)];
    TEMPAT.forEach(([x, z, a, panjang], i) => {
      const g = new THREE.Group(); g.scale.setScalar(S); const badan = new THREE.Mesh(geo, kulit); badan.renderOrder = 2; g.add(badan, new THREE.Mesh(buih.geometry, buih.material)); g.children[1].renderOrder = 1;
      const tali = new THREE.Group(); tali.position.set(...UJUNG); const benang = new THREE.Mesh(geoBenang, matBenang), umpan = new THREE.Mesh(geoUmpan, matUmpan), pl = new THREE.Mesh(apung, matUmpan); benang.renderOrder = 2; pl.position.y = -UJUNG[1] - 0.12; tali.add(benang, umpan, pl); g.add(tali); dunia.scene.add(g);
      const ux = x + (cos(a) * UJUNG[0] + sin(a) * UJUNG[2]) * S, uz = z + (cos(a) * UJUNG[2] - sin(a) * UJUNG[0]) * S, dalam = min(panjang, -tinggi(ux, uz) - 3);
      this.isi.push({ g, tali, umpan, benang, x, z, a, dalam, p: i * 1.7 });
      dunia.rombongan(ikan[i % 2], ux, -dalam, uz, 2.6, i % 2 ? 0.42 : -0.42, 12, 1.6, 0.8); // ikan yang penasaran dengan umpannya
    });
    if (import.meta.env.DEV) for (const n of this.isi) for (const l of LETAK) if (l.y > -20 && jarakBangkai(l, n.x, n.z) < 9) console.warn("nelayan terlalu dekat dengan", l.id);
  }
  perbarui(kam: THREE.Vector3) {
    const t = WAKTU.value, jauh = this.dunia.jarakPandang();
    for (const n of this.isi) {
      n.g.visible = kam.y > -70 && hypot(n.x - kam.x, kam.y, n.z - kam.z) < jauh; if (!n.g.visible) continue; const p = n.p;
      const gx = n.x + sin(t * 0.11 + p) * 0.7, gz = n.z + cos(t * 0.09 + p) * 0.7; n.g.position.set(gx, ombak(gx, gz), gz); n.g.rotation.set(sin(t * 0.8 + p) * 0.035, n.a + sin(t * 0.07 + p) * 0.06, sin(t * 1.05 + p * 2) * 0.05);
      // Umpan diayun pelan. Sesekali talinya disentak, seperti ada yang menggigit.
      const u = (t + p * 5) % 13, sentak = u < 1.4 ? sin(u * 22) * (1.4 - u) * 0.45 : 0, L = UJUNG[1] + (n.dalam + sin(t * 0.7 + p) * 0.45 + sentak) / S;
      n.tali.rotation.set(sin(t * 0.5 + p) * 0.03 - n.g.rotation.x, 0, cos(t * 0.43 + p) * 0.03 - n.g.rotation.z); n.benang.scale.y = L - 0.8; n.umpan.position.y = -L; n.umpan.rotation.y = t * 0.6 + p;
    }
  }
  /** Setinggi apa kapal selam boleh naik di titik ini, supaya tidak menembus lambung jukung. */
  langit(x: number, z: number) {
    let y = 0; for (const { g, a } of this.isi) { const dx = x - g.position.x, dz = z - g.position.z; if (abs(dx) + abs(dz) > 22) continue; const k = max(abs(dx * cos(a) - dz * sin(a)) - 2.9 * S, 0), m = max(abs(dx * sin(a) + dz * cos(a)) - 5 * S, 0); y = min(y, -4 + THREE.MathUtils.smoothstep(hypot(k, m), 1.5, 6) * 4); } return y;
  }
  /** Jarak ke umpan terdekat. */
  dekat(p: THREE.Vector3) { let j = 1e9; for (const n of this.isi) j = min(j, hypot(n.x - p.x, max(0, -n.dalam - p.y), n.z - p.z)); return j; }
}
