// Merakit satu bangkai sampai siap pakai: tiga tingkat kerincian, peta bagian yang padat, dan titik tumbuh karang. Dijalankan di pekerja latar supaya permainan tidak tersendat.
import * as THREE from "three";
import type { IdBangkai } from "./bangkai";
import { RESEP, bangunAlam, bangunBangkai, type IdAlam } from "./model-bangkai";
import { ringkas } from "./ringan";

export interface Bentukan { pos: Float32Array; arah: Int8Array; warna: Uint16Array; idx: Uint16Array | Uint32Array }
/** Kotak-kotak kecil yang terisi, dan tinggi teratas tiap kolomnya. */
export interface Padat { s: number; min: [number, number, number]; n: [number, number, number]; isi: Uint8Array; atap: Float32Array }
export interface Rakitan { id: IdBangkai | IdAlam; tingkat: Bentukan[]; letak: number[]; padat: Padat; /** letak karang per jenis */ karang: Float32Array[]; kotak: number[] }

export const JENIS_KARANG = 5;
const SEL = 0.8;
const urai = (g: THREE.BufferGeometry): Bentukan => ({ pos: g.attributes.position.array as Float32Array, arah: g.attributes.normal.array as Int8Array, warna: g.attributes.color.array as Uint16Array, idx: g.index!.array as Uint16Array });

export function rakit(id: IdBangkai | IdAlam): Rakitan {
  const alam = id === "gerbang" || id === "menara", { geo, letak } = alam ? bangunAlam(id) : bangunBangkai(id), kerasN = geo.userData.keras as number, ix = geo.index!.array, P = geo.attributes.position;
  const w = new Float32Array(P.count * 3), v = new THREE.Vector3(), kotak = new THREE.Box3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(letak).toArray(w, i * 3); kotak.expandByPoint(v); }
  // ---------- bagian padat ----------
  const min: [number, number, number] = [kotak.min.x - SEL, -SEL, kotak.min.z - SEL], n = [0, 1, 2].map((k) => Math.ceil((kotak.max.getComponent(k) - min[k]) / SEL) + 2) as [number, number, number], isi = new Uint8Array(n[0] * n[1] * n[2]), atap = new Float32Array(n[0] * n[2]).fill(-1);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(), luas = new Float32Array(kerasN / 3); let total = 0;
  for (let t = 0; t < kerasN; t += 3) {
    a.fromArray(w, ix[t] * 3); b.fromArray(w, ix[t + 1] * 3); c.fromArray(w, ix[t + 2] * 3); e.subVectors(b, a); f.subVectors(c, a); const L = Math.max(e.length(), f.length(), b.distanceTo(c)), k = Math.min(24, Math.ceil(L / (SEL * 0.6)));
    for (let i = 0; i <= k; i++) for (let j = 0; i + j <= k; j++) { v.copy(a).addScaledVector(e, i / k).addScaledVector(f, j / k); if (v.y < 0) continue; const X = Math.floor((v.x - min[0]) / SEL), Y = Math.floor((v.y - min[1]) / SEL), Z = Math.floor((v.z - min[2]) / SEL); isi[(Z * n[1] + Y) * n[0] + X] = 1; const q = Z * n[0] + X; if (v.y > atap[q]) atap[q] = v.y; }
    e.cross(f); const A = e.length() / 2; luas[t / 3] = e.y / (A * 2 || 1) > 0.35 && a.y > 0.5 ? Math.min(A, 0.6) : e.y / (A * 2 || 1) < -0.35 && a.y > 0.5 ? Math.min(A, 0.6) * 0.8 : 0; total += luas[t / 3];
  }
  // ---------- karang yang tumbuh di atasnya ----------
  let benih = 7; const acak = () => { benih = (benih * 16807) % 2147483647; return benih / 2147483647; };
  const lebat = alam ? (id === "gerbang" ? 90 : 110) : Math.round((RESEP[id].karang ?? 1) * Math.min(62, 14 + kotak.max.z * 1.4)), titik: number[][] = Array.from({ length: JENIS_KARANG }, () => []), sudah: THREE.Vector3[] = [], M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), atas = new THREE.Vector3(0, 1, 0);
  const jumlah = new Float32Array(luas.length); let r = 0; for (let i = 0; i < luas.length; i++) jumlah[i] = r += luas[i];
  for (let i = 0, coba = 0; i < lebat && coba < lebat * 14 && total > 0; coba++) {
    const x = acak() * total; let lo = 0, hi = jumlah.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (jumlah[m] < x) lo = m + 1; else hi = m; }
    a.fromArray(w, ix[lo * 3] * 3); b.fromArray(w, ix[lo * 3 + 1] * 3); c.fromArray(w, ix[lo * 3 + 2] * 3); let u = acak(), o = acak(); if (u + o > 1) { u = 1 - u; o = 1 - o; } v.copy(a).addScaledVector(b.sub(a), u).addScaledVector(c.sub(a), o);
    // Hanya di bagian paling atas yang terbuka, dan tidak saling menumpuk.
    if (atap[Math.floor((v.z - min[2]) / SEL) * n[0] + Math.floor((v.x - min[0]) / SEL)] > v.y + 0.9 || sudah.some((p) => p.distanceToSquared(v) < 1.6)) continue;
    const jenis = Math.floor(acak() * JENIS_KARANG), besar = (alam ? 0.55 : 0.32) + acak() ** 2 * (alam ? 0.75 : 0.5); sudah.push(v.clone()); q.setFromAxisAngle(atas, acak() * 6.28); v.y -= 0.1; M.compose(v, q, s.setScalar(besar)); titik[jenis].push(...M.elements); i++;
  }
  const tingkat = [geo, ringkas(geo, alam ? 4200 : 11000), ringkas(geo, alam ? 1100 : 3000)].map(urai);
  return { id, tingkat, letak: letak.elements, padat: { s: SEL, min, n, isi, atap }, karang: titik.map((t) => new Float32Array(t)), kotak: [...kotak.min.toArray(), ...kotak.max.toArray()] };
}
