// Versi ringan sebuah model, untuk dilihat dari jauh. Titik yang berdekatan digabung sampai jumlah segitiganya cukup kecil.
import * as THREE from "three";

const simpanan = new WeakMap<THREE.BufferGeometry, Map<number, THREE.BufferGeometry>>();
export const segitiga = (g: THREE.BufferGeometry) => (g.index ? g.index.count : g.attributes.position.count) / 3;

/** Hasilnya disimpan, jadi aman dipanggil berulang. */
export function ringkas(g: THREE.BufferGeometry, target: number): THREE.BufferGeometry {
  if (segitiga(g) <= target * 1.25) return g;
  let ada = simpanan.get(g); if (!ada) simpanan.set(g, (ada = new Map())); const lama = ada.get(target); if (lama) return lama;
  const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, ix = g.index!.array, V = p.count;
  if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox!, u = b.getSize(new THREE.Vector3()), besar = Math.max(u.x, u.y, u.z);
  // Titik satu kotak memakai satu posisi (tidak ada celah), tapi warna dan arah permukaannya dipisah per sisi,
  // supaya sisi atas dan bawah benda tipis seperti sirip dan karang meja tidak tercampur.
  const sisi = new Uint8Array(V), kotak = new Uint32Array(V), ke = new Uint32Array(V); let nKotak = 0, isi = 0, idx: number[] = [];
  for (let i = 0; i < V; i++) { const x = n.getX(i), y = n.getY(i), z = n.getZ(i), X = Math.abs(x), Y = Math.abs(y), Z = Math.abs(z); sisi[i] = X >= Y && X >= Z ? (x > 0 ? 0 : 1) : Y >= Z ? (y > 0 ? 2 : 3) : z > 0 ? 4 : 5; }
  for (let N = Math.sqrt(target) * 1.8; N > 3; N *= 0.85) {
    const s = N / besar, peta = new Map<number, number>(), petaSisi = new Map<number, number>(), pernah = new Set<number>(); nKotak = isi = 0; idx = [];
    for (let i = 0; i < V; i++) {
      const k = (Math.floor((p.getX(i) - b.min.x) * s) * 512 + Math.floor((p.getY(i) - b.min.y) * s)) * 512 + Math.floor((p.getZ(i) - b.min.z) * s);
      let q = peta.get(k); if (q === undefined) peta.set(k, (q = nKotak++)); kotak[i] = q;
      const m = q * 6 + sisi[i]; let j = petaSisi.get(m); if (j === undefined) petaSisi.set(m, (j = isi++)); ke[i] = j;
    }
    for (let i = 0; i < ix.length; i += 3) {
      const A = ix[i], B = ix[i + 1], D = ix[i + 2]; if (kotak[A] === kotak[B] || kotak[B] === kotak[D] || kotak[A] === kotak[D]) continue;
      const x = ke[A], y = ke[B], z = ke[D], r = Math.min(x, y, z), t = Math.max(x, y, z), k = (r * isi + (x + y + z - r - t)) * isi + t; if (pernah.has(k)) continue; pernah.add(k); idx.push(x, y, z);
    }
    if (idx.length / 3 <= target) break;
  }
  const K = new Float32Array(nKotak * 3), JK = new Uint32Array(nKotak), P = new Float32Array(isi * 3), M = new Float32Array(isi * 3), C = new Float32Array(isi * 3), J = new Uint32Array(isi);
  for (let i = 0; i < V; i++) {
    const j = ke[i], k = j * 3, q = kotak[i] * 3; J[j]++; JK[kotak[i]]++;
    K[q] += p.getX(i); K[q + 1] += p.getY(i); K[q + 2] += p.getZ(i); M[k] += n.getX(i); M[k + 1] += n.getY(i); M[k + 2] += n.getZ(i); C[k] += c.getX(i); C[k + 1] += c.getY(i); C[k + 2] += c.getZ(i);
  }
  for (let i = 0; i < V; i++) for (let m = 0; m < 3; m++) P[ke[i] * 3 + m] = K[kotak[i] * 3 + m] / JK[kotak[i]];
  const Mi = new Int8Array(isi * 4), Ci = new Uint16Array(isi * 4);
  for (let j = 0; j < isi; j++) {
    const k = j * 3, l = Math.hypot(M[k], M[k + 1], M[k + 2]) || 1;
    for (let m = 0; m < 3; m++) { Mi[j * 4 + m] = Math.round((M[k + m] / l) * 127); Ci[j * 4 + m] = Math.round(Math.min(1, C[k + m] / J[j]) * 65535); } Ci[j * 4 + 3] = 65535;
  }
  const h = new THREE.BufferGeometry(); h.setAttribute("position", new THREE.BufferAttribute(P, 3)); h.setAttribute("normal", new THREE.BufferAttribute(Mi, 4, true)); h.setAttribute("color", new THREE.BufferAttribute(Ci, 4, true));
  h.setIndex(new THREE.BufferAttribute(new Uint16Array(idx), 1)); h.boundingSphere = g.boundingSphere?.clone() ?? null; h.boundingBox = b.clone();
  ada.set(target, h); return h;
}

/** Tiga tingkat: dekat, sedang, jauh. Model yang menyiapkan versinya sendiri (lamun) memakai userData.ringan. */
export function tingkatan(g: THREE.BufferGeometry): THREE.BufferGeometry[] {
  const sendiri = g.userData.ringan as THREE.BufferGeometry[] | undefined; if (sendiri) return [g, ...sendiri];
  const n = segitiga(g); return [g, ringkas(g, Math.max(160, Math.round(n * 0.42))), ringkas(g, Math.max(80, Math.min(240, Math.round(n * 0.16))))];
}
