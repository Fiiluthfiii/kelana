// Bangkai dan batu besar di dunia game: dirakit di latar, digambar sesuai jarak, dan badannya tidak bisa ditembus kapal selam.
import * as THREE from "three";
import type { IdBangkai } from "./bangkai";
import { bahan } from "./bentuk";
import type { Dunia } from "./dunia";
import { tinggi } from "./dunia";
import { ALAM, LETAK, jarakBangkai, type Alam, type Letak } from "./letak-bangkai";
import { modelAnemonKecil, modelGorgon, modelKarang, modelKarangTabung, modelSpons } from "./model";
import type { Bentukan, Padat, Rakitan } from "./rakit-bangkai";
import { tingkatan } from "./ringan";

interface Isi { l: Letak | Alam; g: THREE.Group; skala: number; mesh: THREE.Mesh | null; tingkat: THREE.BufferGeometry[]; hiasan: { m: THREE.InstancedMesh; tk: THREE.BufferGeometry[] }[]; padat: Padat | null; balik: THREE.Matrix4; tinggi: number }
const KULIT = new Map<IdBangkai, 1 | 2 | 3>(); for (const id of ["belitung", "intan", "cirebon", "karawang", "geldermalsen", "teksing", "buaya", "jepara", "flor", "bajo"] as const) KULIT.set(id, 2); for (const id of ["catalina", "morotai", "p47", "ambon"] as const) KULIT.set(id, 3);

export class Karam {
  readonly isi: Isi[] = []; private antre: string[]; private sibuk = false; private hasil = new Map<string, Rakitan>(); private pekerja: Worker | null = null;
  private kulit = [1, 2, 3].map((bangkai) => { const m = bahan({ bangkai: bangkai as 1 | 2 | 3, kilap: bangkai === 3 ? 0.5 : 0.22, kasar: 0.8 }); m.side = THREE.DoubleSide; return m; }); private batu = bahan({ kasar: 1.5, kilap: 0.25 });
  private flora = [[modelKarang(false), 0], [modelGorgon(), 0.05], [modelSpons(false), 0], [modelAnemonKecil(), 0.09], [modelKarangTabung(), 0.02]].map(([g, goyang]) => ({ tk: tingkatan(g as THREE.BufferGeometry), mat: bahan({ goyang: goyang as number, teduh: 0.8, kasar: 0.7, kilap: 0.35 }) }));
  private pemanas = new THREE.Group(); private bingkai = 0; private pos = new THREE.Vector3(); private v = new THREE.Vector3(); private u = new THREE.Vector3(); private wc = new THREE.Color();
  /** Dipanggil begitu sebuah bangkai selesai dirakit. */
  jadi?: (id: IdBangkai) => void;

  constructor(private dunia: Dunia) {
    for (const l of [...LETAK, ...ALAM]) {
      const g = new THREE.Group(), skala = "alam" in l ? l.skala : 1; g.position.set(l.x, "alam" in l ? this.pijak(l) : l.y, l.z); g.rotation.y = l.arah; g.scale.setScalar(skala); g.updateMatrixWorld(true); g.visible = false; dunia.scene.add(g);
      this.isi.push({ l, g, skala, mesh: null, tingkat: [], hiasan: [], padat: null, balik: g.matrixWorld.clone().invert(), tinggi: 8 });
    }
    // Segitiga kosong dengan bahan yang sama, supaya kartu grafis menyiapkan kulit bangkai selagi layar masih gelap, bukan saat bangkai pertama terlihat.
    const kosong = susun({ pos: new Float32Array(9), arah: new Int8Array(12), warna: new Uint16Array(12), idx: new Uint16Array([0, 1, 2]) } as Bentukan); for (const b of [...this.kulit, this.batu]) { const m = new THREE.Mesh(kosong, b); m.frustumCulled = false; this.pemanas.add(m); } dunia.scene.add(this.pemanas);
    this.antre = [...new Set(this.isi.map((i) => i.l.id))];
    try { this.pekerja = new Worker(new URL("./pekerja-bangkai.ts", import.meta.url), { type: "module" }); this.pekerja.onmessage = (e) => this.terima(e.data); this.pekerja.onerror = () => this.tanpaPekerja(); } catch { this.pekerja = null; }
  }
  /** Batu alam ditanam di titik terendah di bawah kakinya supaya tidak melayang di lereng. */
  private pijak(l: Alam) { let y = 0; const r = (l.id === "gerbang" ? 11 : 6) * l.skala, n = l.id === "gerbang" ? 2 : 8; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - l.arah; y = Math.min(y, tinggi(l.x + Math.cos(a) * r, l.z + Math.sin(a) * r)); } return y - 0.3; }
  private tanpaPekerja() { this.pekerja?.terminate(); this.pekerja = null; this.sibuk = false; }

  /** Minta rakitan berikutnya, yang paling dekat dengan kapal lebih dulu. */
  private minta() {
    if (this.sibuk || !this.antre.length) return; let i = 0, j = 1e9; for (const [k, id] of this.antre.entries()) for (const o of this.isi) if (o.l.id === id) { const d = Math.hypot(o.l.x - this.pos.x, o.l.z - this.pos.z); if (d < j) { j = d; i = k; } }
    const id = this.antre[i]; this.sibuk = true;
    if (this.pekerja) this.pekerja.postMessage(id); else void import("./rakit-bangkai").then((r) => this.terima(r.rakit(id as IdBangkai)));
  }
  private terima(r: Rakitan) {
    this.sibuk = false; this.antre = this.antre.filter((x) => x !== r.id); this.hasil.set(r.id, r);
    const kotak = new THREE.Box3(new THREE.Vector3(...r.kotak.slice(0, 3)), new THREE.Vector3(...r.kotak.slice(3))), M = new THREE.Matrix4().fromArray(r.letak), tk = r.tingkat.map((t) => susun(t));
    for (const o of this.isi) {
      if (o.l.id !== r.id) continue; const alam = "alam" in o.l; o.tingkat = tk; o.padat = r.padat; o.tinggi = kotak.max.y * o.skala;
      const m = new THREE.Mesh(tk[2], alam ? this.batu : this.kulit[(KULIT.get(o.l.id as IdBangkai) ?? 1) - 1]); m.matrixAutoUpdate = false; m.matrix.copy(M); o.g.add(m); o.mesh = m;
      r.karang.forEach((k, jenis) => {
        const n = k.length / 16; if (!n || r.id === "nanggala") return; const f = this.flora[jenis], h = new THREE.InstancedMesh(f.tk[0], f.mat, n); h.instanceMatrix.array.set(k);
        for (let i = 0; i < n; i++) h.setColorAt(i, this.wc.set([0xffffff, 0xffc7f0, 0xffe39a, 0xb9d8ff, 0xffb59a][(i * 7 + jenis) % 5])); h.computeBoundingSphere(); o.g.add(h); o.hiasan.push({ m: h, tk: f.tk });
      });
      o.g.updateMatrixWorld(true); if (!alam) this.jadi?.(o.l.id as IdBangkai);
    }
  }
  get siap() { return this.isi.filter((o) => o.mesh).length; }

  perbarui(kam: THREE.Vector3, pos: THREE.Vector3, hemat: boolean) {
    if (this.pemanas.visible && ++this.bingkai > 12) this.pemanas.visible = false; this.pos.copy(pos); this.minta(); const jangkau = this.dunia.jarakPandang();
    for (const o of this.isi) {
      if (!o.mesh) continue; const d = Math.hypot(jarakBangkai(o.l, kam.x, kam.z), Math.max(0, kam.y - o.g.position.y - o.tinggi, o.g.position.y - kam.y)); o.g.visible = d < jangkau; if (!o.g.visible) continue;
      o.mesh.geometry = o.tingkat[d < (hemat ? 9 : 34) ? 0 : d < 78 ? 1 : 2]; for (const h of o.hiasan) h.m.geometry = h.tk[d < 18 ? 0 : d < 55 ? 1 : 2];
    }
  }

  private terisi(p: Padat, x: number, y: number, z: number) { return x >= 0 && y >= 0 && z >= 0 && x < p.n[0] && y < p.n[1] && z < p.n[2] && p.isi[(z * p.n[1] + y) * p.n[0] + x] === 1; }
  /** Dorong bola sejauh r keluar dari badan bangkai. Mengembalikan true kalau tersentuh. */
  tolak(p: THREE.Vector3, vel: THREE.Vector3, r: number) {
    let kena = false;
    for (const o of this.isi) {
      const q = o.padat; if (!q || jarakBangkai(o.l, p.x, p.z) > r + 7) continue;
      for (let putaran = 0; putaran < 3; putaran++) {
        const l = this.v.copy(p).applyMatrix4(o.balik), R = r / o.skala, k = Math.ceil(R / q.s), X = Math.floor((l.x - q.min[0]) / q.s), Y = Math.floor((l.y - q.min[1]) / q.s), Z = Math.floor((l.z - q.min[2]) / q.s); let j = R, ada = false; const n = this.u.set(0, 0, 0);
        for (let z = Z - k; z <= Z + k; z++) for (let y = Y - k; y <= Y + k; y++) for (let x = X - k; x <= X + k; x++) {
          if (!this.terisi(q, x, y, z)) continue; const dx = l.x - (q.min[0] + (x + 0.5) * q.s), dy = l.y - (q.min[1] + (y + 0.5) * q.s), dz = l.z - (q.min[2] + (z + 0.5) * q.s), d = Math.hypot(dx, dy, dz); if (d < j) { j = d; n.set(dx, dy, dz); ada = true; }
        }
        if (!ada) break; kena = true; if (j < 1e-3) n.set(0, 1, 0); n.normalize().transformDirection(o.g.matrixWorld); p.addScaledVector(n, (R - j) * o.skala + 0.01); const v = vel.dot(n); if (v < 0) vel.addScaledVector(n, -v);
      }
    }
    return kena;
  }
  /** Tinggi teratas bangkai atau batu di titik ini, atau -999 kalau kosong. */
  atap(x: number, z: number) {
    let t = -999;
    for (const o of this.isi) {
      const q = o.padat; if (!q || jarakBangkai(o.l, x, z) > 6) continue; const l = this.v.set(x, 0, z).applyMatrix4(o.balik), X = Math.floor((l.x - q.min[0]) / q.s), Z = Math.floor((l.z - q.min[2]) / q.s);
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (X + i >= 0 && Z + j >= 0 && X + i < q.n[0] && Z + j < q.n[2]) { const h = q.atap[(Z + j) * q.n[0] + X + i]; if (h > 0) t = Math.max(t, o.g.position.y + h * o.skala); }
    } return t;
  }
  /** Ada badan bangkai tepat di titik ini? Dipakai kamera. */
  didalam(p: THREE.Vector3) {
    for (const o of this.isi) { const q = o.padat; if (!q || jarakBangkai(o.l, p.x, p.z) > 4) continue; const l = this.v.copy(p).applyMatrix4(o.balik), X = Math.floor((l.x - q.min[0]) / q.s), Y = Math.floor((l.y - q.min[1]) / q.s), Z = Math.floor((l.z - q.min[2]) / q.s); for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) if (this.terisi(q, X + x, Y + y, Z + z)) return true; } return false;
  }
}
function susun(t: Bentukan) {
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(t.pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(t.arah, 4, true)); g.setAttribute("color", new THREE.BufferAttribute(t.warna, 4, true)); g.setIndex(new THREE.BufferAttribute(t.idx, 1)); g.computeBoundingSphere(); return g;
}
