// Memotret tiap model 3D sekali saat memuat, buat kartu dan jurnal. Sekaligus mengirim modelnya ke GPU supaya tidak ada sendatan saat pertama kali ditemui.
import * as THREE from "three";
import { BIOTA, type IdBiota } from "./biota";
import type { IdBenda } from "./cerita-ekspedisi";
import { SKALA_TITIK, Tubuh } from "./model";
import { bendaUtuh } from "./model-ekspedisi";

const L = 640, T = 480;
const DARI_ATAS: IdBiota[] = ["manta", "paribintik", "parielang", "bintangbiru", "bintangrapuh", "bulubabi"], DARI_DEPAN: IdBiota[] = ["dumbo", "angler", "blobfish", "megamouth", "kepitinglaba", "yeti", "bigfin", "hiumartil", "fangtooth", "kima", "chimaera", "singa", "goblin", "wolffish"];

/** Potret satu biota ke kanvas yang sedang dipakai r. */
export class Studio {
  private s = new THREE.Scene(); private k = new THREE.PerspectiveCamera(26, L / T, 0.05, 400);
  constructor(private r: THREE.WebGLRenderer) {
    this.s.add(new THREE.HemisphereLight(0xf2ffff, 0x5a88a8, 2.5)); const l = new THREE.DirectionalLight(0xfff2d8, 2.7); l.position.set(3, 5, 4); this.s.add(l);
    const b = new THREE.DirectionalLight(0x8fd8ff, 1.4); b.position.set(-3, 1, -3); this.s.add(b);
  }
  foto(id: IdBiota) {
    const { r, s, k } = this, t = new Tubuh(id); t.fase = 0.8; t.gerakkan(0);
    // Jauh di atas garis air supaya motif cahaya permukaan tidak ikut terpotret.
    t.position.y = 40; s.add(t);
    const g = (t.children[0] as THREE.Mesh).geometry; g.computeBoundingBox(); const u = g.boundingBox!.getSize(new THREE.Vector3()), c = g.boundingBox!.getCenter(new THREE.Vector3()); c.y += 40;
    const arah = DARI_ATAS.includes(id) ? new THREE.Vector3(0.45, 1.1, 0.8) : DARI_DEPAN.includes(id) ? new THREE.Vector3(0.62, 0.26, 0.9) : u.y > Math.max(u.x, u.z) * 0.9 ? new THREE.Vector3(0.6, 0.2, 1) : new THREE.Vector3(1, 0.24, 0.42);
    k.position.copy(c).add(arah.normalize()); k.lookAt(c); k.updateMatrixWorld(); const inv = k.matrixWorldInverse.copy(k.matrixWorld).invert(), v = new THREE.Vector3(), tan = Math.tan(THREE.MathUtils.degToRad(13)); let j = 0;
    // Mundur sampai semua titik model masuk bingkai.
    const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { v.fromBufferAttribute(p, i); v.y += 40; v.applyMatrix4(inv); v.z += 1; j = Math.max(j, v.z + Math.abs(v.y) / tan, v.z + Math.abs(v.x) / (tan * k.aspect)); }
    k.position.copy(c).addScaledVector(arah, j * 1.06); k.updateMatrixWorld(); SKALA_TITIK.value = T / 2 / tan;
    r.render(s, k); s.remove(t);
  }
  benda(o: THREE.Object3D, arah: THREE.Vector3) {
    const { r, s, k } = this; o.position.y = 40; s.add(o); const u = new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere()); k.position.copy(u.center).addScaledVector(arah.normalize(), (u.radius / Math.sin(THREE.MathUtils.degToRad(13))) * 0.94); k.lookAt(u.center); k.updateMatrixWorld(); r.render(s, k); s.remove(o); o.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } });
  }
  siapkan() { this.r.setPixelRatio(1); this.r.setSize(L, T, false); this.r.setClearColor(0, 0); }
}

/** Foto benda ekspedisi untuk kartu dan hadiah. */
export function potretBenda(r: THREE.WebGLRenderer) {
  const st = new Studio(r), hasil = {} as Record<IdBenda | "kamera", string>, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z); st.siapkan();
  for (const [id, a] of [["kamera", V(0.5, 0.35, 1)], ["koin", V(0.35, 0.2, 1)], ["mangkuk", V(0.3, 0.75, 1)], ["guci", V(0.3, 0.3, 1)], ["tumpukan", V(0.3, 0.45, 1)], ["botol", V(0.5, 0.15, 1)], ["cangkang", V(0.9, 0.35, 0.7)], ["topi", V(0.9, 0.4, 0.8)], ["pelampung", V(1, 0.15, 0.4)], ["bendera", V(1, 0.1, 0.25)], ["lentera", V(0.35, 0.1, 1)], ["robot", V(0.45, 0.15, 1)], ["sirene", V(0.4, 0.25, 1)], ["bintang", V(0.3, 0.1, 1)], ["gunung", V(0.6, 0.35, 1)], ["peti", V(0.5, 0.4, 1)]] as const) { st.benda(bendaUtuh(id), a); hasil[id] = r.domElement.toDataURL("image/webp", 0.88); }
  return hasil;
}

/** Beri browser kesempatan menggambar. Tidak ikut melambat kalau tab sedang di belakang, beda dengan setTimeout. */
const napas = () => new Promise<void>((ok) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); ok(); }; c.port2.postMessage(0); });

export async function potretSemua(r: THREE.WebGLRenderer, maju: (bagian: number) => void) {
  const st = new Studio(r), hasil = {} as Record<IdBiota, string>, k = document.createElement("canvas"), c = k.getContext("2d")!; k.width = L; k.height = T;
  const simpan: Promise<void>[] = []; let t = performance.now(); st.siapkan();
  for (const [i, b] of BIOTA.entries()) {
    st.foto(b.id); c.clearRect(0, 0, L, T); c.drawImage(r.domElement, 0, 0);
    simpan.push(new Promise((ok) => k.toBlob((x) => { if (x) hasil[b.id] = URL.createObjectURL(x); ok(); }, "image/webp", 0.86)));
    if (performance.now() - t > 40) { maju((i + 1) / BIOTA.length); await napas(); t = performance.now(); }
  }
  await Promise.all(simpan); return hasil;
}
