// Alat untuk menulis ekspedisi: aktor hewan, percikan, dan perintah cerita yang bisa ditunggu.
// Aturan utamanya: boleh menegangkan, tapi tidak pernah kalah. Kalau anak lama mencari, petunjuknya makin jelas.
import * as THREE from "three";
import { WAKTU } from "./bentuk";
import type { IdBangkai } from "./bangkai";
import type { IdBiota } from "./biota";
import { BANTUAN } from "./cerita-ekspedisi";
import { tinggi } from "./dunia";
import type { Game, Sasaran, Tuju } from "./game";
import { Tubuh, pendar } from "./model";
import { gelang, kepul } from "./model-ekspedisi";
import { bunyi } from "./suara";

const { sin, cos, PI, min, max, hypot, exp, atan2 } = Math, jepit = THREE.MathUtils.clamp, lerp = THREE.MathUtils.lerp;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const sudut = (d: number) => { d %= 2 * PI; return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
/** Titik di atas pasir. */
export const pasir = (x: number, z: number, naik = 0) => V(x, tinggi(x, z) + naik, z);

/** Hewan yang digerakkan oleh cerita, bukan oleh kebiasaannya. */
export class Aktor {
  readonly t: Tubuh; readonly v = V(0, 0, 0); readonly pos: THREE.Vector3; cepat = 1; tegak = false; muncul = true;
  constructor(private g: Game, id: IdBiota, readonly skala: number, pos: THREE.Vector3, hadap = 0) { this.t = new Tubuh(id); this.t.scale.setScalar(skala); this.pos = pos.clone(); this.t.position.copy(pos); this.t.rotation.y = hadap; g.dunia.scene.add(this.t); }
  /** Berenang menuju titik, melambat saat hampir sampai. */
  ke(p: THREE.Vector3, laju: number, dt: number, lincah = 2.2) {
    const m = p.clone().sub(this.pos), l = m.length(); if (l > 1e-4) m.multiplyScalar(min(laju, l * 1.5) / l); this.v.lerp(m, 1 - exp(-lincah * dt)); this.pos.addScaledVector(this.v, dt);
    this.pos.y = min(max(this.pos.y, tinggi(this.pos.x, this.pos.z) + this.t.jari * this.skala * 0.45), -0.5); if (this.v.lengthSq() > 0.4) this.hadap(this.v, dt); return l;
  }
  hadap(a: THREE.Vector3, dt: number, cepat = 4) { const r = this.t.rotation, k = 1 - exp(-cepat * dt), d = sudut(atan2(a.x, a.z) - r.y); r.y += d * k; if (!this.tegak) r.x += (jepit(-atan2(a.y, hypot(a.x, a.z)), -0.9, 0.9) - r.x) * k; r.z = lerp(r.z, jepit(-d, -0.35, 0.35), k); }
  gambar(dt: number) { this.t.position.copy(this.pos); this.t.visible = this.muncul && this.pos.distanceTo(this.g.kam.position) < this.g.dunia.jarakPandang() + this.t.jari * this.skala; if (this.t.visible) this.t.gerakkan(dt, this.cepat); }
  buang() { this.t.removeFromParent(); }
}

/** Percikan: gelembung, tinta, pasir, dan kilau. Satu kumpulan dipakai bergantian supaya ringan. */
export class Percikan {
  private isi: { s: THREE.Sprite; v: THREE.Vector3; h: number; lama: number; b0: number; b1: number; a: number }[] = []; private ke = 0;
  constructor(induk: THREE.Scene, n = 150) { for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; induk.add(s); this.isi.push({ s, v: V(0, 0, 0), h: 0, lama: 1, b0: 1, b1: 1, a: 1 }); } }
  sembur(p: THREE.Vector3, n: number, o: { jenis: "kepul" | "kilau" | "gelembung"; warna?: number; besar?: [number, number]; laju?: number; naik?: number; lama?: number; pekat?: number; sebar?: number; arah?: THREE.Vector3 }, gelembung?: THREE.Texture) {
    for (let i = 0; i < n; i++) {
      const x = this.isi[(this.ke = (this.ke + 1) % this.isi.length)], a = Math.random() * 2 * PI, q = Math.random() * 2 - 1, r = Math.sqrt(1 - q * q), l = (o.laju ?? 3) * (0.4 + Math.random() * 0.8), m = x.s.material, sb = o.sebar ?? 0.6;
      m.map = o.jenis === "kepul" ? kepul() : o.jenis === "kilau" ? pendar() : gelembung ?? pendar(); m.color.set(o.warna ?? 0xffffff); m.blending = o.jenis === "kilau" ? THREE.AdditiveBlending : THREE.NormalBlending; m.rotation = o.jenis === "kepul" ? a : 0; m.needsUpdate = true;
      x.v.set(cos(a) * r * l, q * l + (o.naik ?? 0), sin(a) * r * l); if (o.arah) x.v.add(o.arah); x.s.position.set(p.x + cos(a) * sb * Math.random(), p.y + q * sb, p.z + sin(a) * sb * Math.random()); [x.b0, x.b1] = o.besar ?? [0.3, 0.6]; x.lama = (o.lama ?? 1.4) * (0.7 + Math.random() * 0.6); x.h = 1; x.a = o.pekat ?? 0.8; x.s.visible = true;
    }
  }
  perbarui(dt: number) { for (const x of this.isi) { if (x.h <= 0) continue; x.h -= dt / x.lama; if (x.h <= 0) { x.s.visible = false; continue; } x.v.multiplyScalar(exp(-1.1 * dt)); x.s.position.addScaledVector(x.v, dt); const u = 1 - x.h; x.s.scale.setScalar(lerp(x.b0, x.b1, Math.sqrt(u))); x.s.material.opacity = x.a * min(1, u * 8) * min(1, x.h * 2); if (x.s.position.y > -0.3) x.s.visible = false; } }
  bersih() { for (const x of this.isi) { x.h = 0; x.s.visible = false; } }
}

/** Lepas dari dunia dan kembalikan memorinya. Gambar bersama (kepul, pendar, jaring) dibiarkan. */
function buang(o: THREE.Object3D) { o.removeFromParent(); o.traverse((x) => { const m = x as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); if (m.isMesh || (x as THREE.Sprite).isSprite) (m.material as THREE.Material).dispose(); }); }

export interface Aksi { teks: string; siap: boolean; jalan: () => void }
export interface Bidik { p: THREE.Vector3; nama: string; isi: number; siap: boolean; /** Lampu jalan: merah berarti berhenti. */ warna?: "merah" | "hijau" }

export abstract class Lakon {
  /** Musik menegangkan, dan oksigen lebih awet supaya anak tidak dikejar dua hal sekaligus. */
  tegang = false; /** 0 cerah, 1 gelap berawan, 2 malam. */ gelap = 0; /** Kekuatan guncangan kamera, mereda sendiri. */ guncang = 0; /** Bangkai yang namanya masih rahasia. */ rahasia: IdBangkai | null = null; /** Hewan asli yang sedang diperankan aktor. */ diperankan: IdBiota | null = null;
  tugas = ""; isi = 0; dari = 0; tuju: Tuju | null = null; readonly spot: Sasaran[] = []; gema: { p: THREE.Vector3; nama: string }[] = []; aksi: Aksi | null = null; bidik: Bidik | null = null; /** Biota yang sedang ditunggu untuk ditanya. */ cari: IdBiota | null = null;
  private tunggu_: { cek: () => boolean; ok: () => void }[] = []; private kerja = new Set<(dt: number, t: number) => void>(); private benda = new Set<THREE.Object3D>(); private aktor = new Set<Aktor>(); private pindaian = new Map<Sasaran, () => void>(); private saatPindai: ((id: IdBiota) => void) | null = null; private saatBangkai: ((id: IdBangkai) => void) | null = null;
  /** Ekspedisinya sudah ditinggalkan. Cerita yang masih menunggu jendela ditutup tidak boleh berlanjut di belakang layar. */
  mati = false; private hidup() { if (this.mati) throw new Error("ekspedisi sudah dihentikan"); }
  constructor(protected g: Game) {}
  abstract bagian(k: number): Promise<void>;

  // ---------- alat menulis cerita ----------
  protected get ui() { return this.g.ui; }
  protected misi(tugas: string, isi = 0, dari = 0) { this.tugas = tugas; this.isi = isi; this.dari = dari; this.g.tampilMisi(); }
  protected dialog(d: string[], nama?: string, foto?: string) { this.hidup(); return this.g.ui.dialog(d, nama, foto); }
  /** Pesan singkat yang juga dibacakan, untuk saat tangan sedang sibuk menyetir. */
  protected kata(t: string, lama = 5200, suara = t) { this.g.ui.ucap(t, lama, suara); }
  /** Tunggu sampai syaratnya terpenuhi. Hanya dihitung saat permainan berjalan. */
  protected tunggu(cek: () => boolean) { this.hidup(); return new Promise<void>((ok) => this.tunggu_.push({ cek, ok })); }
  protected jeda(detik: number) { let s = detik; const henti = this.tiap((dt) => { s -= dt; }); return this.tunggu(() => s <= 0).then(henti); }
  /** Kerjakan f tiap bingkai. Mengembalikan cara menghentikannya. */
  protected tiap(f: (dt: number, t: number) => void) { this.hidup(); this.kerja.add(f); return () => { this.kerja.delete(f); }; }
  protected taruh<T extends THREE.Object3D>(o: T, p?: THREE.Vector3) { this.hidup(); if (p) o.position.copy(p); this.g.dunia.scene.add(o); this.benda.add(o); return o; }
  protected angkat(o: THREE.Object3D) { buang(o); this.benda.delete(o); }
  protected peran(id: IdBiota, skala: number, pos: THREE.Vector3, hadap = 0) { this.hidup(); const a = new Aktor(this.g, id, skala, pos, hadap); this.aktor.add(a); return a; }
  protected turunPanggung(a: Aktor) { a.buang(); this.aktor.delete(a); }
  protected jarak(p: THREE.Vector3) { return p.distanceTo(this.g.pos); }
  protected laju() { return this.g.vel.length(); }
  protected depan() { return V(sin(this.g.yaw), 0, cos(this.g.yaw)); }
  /** Panah ke sebuah tempat, lalu tunggu sampai dekat. */
  protected async datangi(p: THREE.Vector3, nama: string, dekat: number) { this.tuju = { p, nama, henti: max(3, dekat - 5), tempat: dekat }; await this.tunggu(() => this.jarak(p) < dekat); this.tuju = null; this.g.antar = false; }
  /** Munculkan sasaran, tunggu sampai dipindai. */
  protected pindai(p: THREE.Vector3, nama: string, jangkau = 13) { const s: Sasaran = { p, jenis: "eks", jangkau, nama }; this.spot.push(s); return new Promise<void>((ok) => this.pindaian.set(s, ok)); }
  terpindai(s: Sasaran) { const i = this.spot.indexOf(s); if (i >= 0) this.spot.splice(i, 1); const f = this.pindaian.get(s); this.pindaian.delete(s); f?.(); }
  /** Tunggu sampai satu biota dipindai, siapa pun dia. */
  protected biotaBerikut() { return new Promise<IdBiota>((ok) => { this.saatPindai = (id) => { this.saatPindai = null; ok(id); }; }); }
  protected bangkaiBerikut() { return new Promise<IdBangkai>((ok) => { this.saatBangkai = (id) => { this.saatBangkai = null; ok(id); }; }); }
  biota(id: IdBiota) { this.saatPindai?.(id); }
  bangkai(id: IdBangkai) { this.saatBangkai?.(id); }
  /** Pelacak: bunyinya makin rapat kalau makin dekat dengan titik yang dicari. */
  protected pelacak(nama: string, titik: () => THREE.Vector3 | null, jauh = 46) {
    let u = 0; const henti = this.tiap((dt) => { const p = titik(); if (!p) { this.ui.ukuran(null); return; } const d = max(0, this.jarak(p) - 7), v = jepit(1 - d / jauh, 0.03, 1); this.ui.ukuran(nama, v, "panas"); u += dt; if (u > lerp(1.5, 0.17, v)) { u = 0; bunyi.lacak(v); } }); return () => { henti(); this.ui.ukuran(null); };
  }
  /** Kalau anak lama mencari, panah muncul sendiri. Panggil hasilnya untuk mengulang hitungan, atau dengan true untuk berhenti. */
  protected bantuan(titik: () => THREE.Vector3 | null, nama: string, detik: number, dekat = 9) {
    let s = 0; const henti = this.tiap((dt) => { const p = titik(); s += dt; if (s < detik || !p) return; if (s - dt < detik) this.kata(BANTUAN); this.tuju = { p, nama, henti: dekat }; }); return (selesai = false) => { s = 0; this.tuju = null; if (selesai) henti(); };
  }
  /** Pastikan kapal ada di sekitar tempat kejadian, misalnya setelah permainan dibuka lagi. */
  protected async kembaliKe(p: THREE.Vector3, nama: string, dekat: number) { if (this.jarak(p) > dekat) { this.misi(`Kembali ke ${nama.toLowerCase()}. Ikuti panahnya!`); await this.datangi(p, nama, dekat); } }
  /** Titik di depan kapal, tempat barang bawaan digantung. */
  protected bawa(o: THREE.Object3D) { this.taruh(o); return this.tiap((dt, t) => { const p = this.g.kapal.localToWorld(V(0, -1.75 + sin(t * 2) * 0.08, 1.9)); o.position.lerp(p, 1 - exp(-9 * dt)); o.rotation.y += dt * 0.7; }); }
  /** Lingkaran cahaya yang harus dilewati berurutan. Kalau lama tidak kena, lingkarannya membesar sendiri. dorong = tambahan laju tiap lingkaran. */
  protected async jalur(titik: THREE.Vector3[], nama: string, o: { warna?: number; r?: number; dorong?: number; saat?: (i: number) => void } = {}) {
    const r = o.r ?? 3.8, cincin = titik.map((p, i) => { const m = this.taruh(gelang(o.warna ?? 0x7ff0dc, r), p), a = (titik[i + 1] ?? p).clone().sub(titik[max(0, i - 1)]); if (a.lengthSq() > 0.01) m.quaternion.setFromUnitVectors(V(0, 1, 0), a.normalize()); return m; }); let ke = 0, lama = 0;
    const henti = this.tiap((dt, t) => {
      if (ke >= titik.length) return; lama += dt; const besar = 1 + min(1.1, max(0, lama - 12) * 0.07); cincin.forEach((m, i) => { m.visible = i >= ke && i < ke + 4; m.scale.setScalar(i === ke ? besar * (1 + sin(t * 5) * 0.05) : 0.85); (m.material as THREE.Material).opacity = i === ke ? 1 : 0.35; });
      this.tuju = { p: titik[ke], nama, henti: 0.5, tempat: 1 }; if (this.jarak(titik[ke]) > r * besar + 1.8) return;
      this.percik.sembur(titik[ke], 12, { jenis: "kilau", warna: o.warna ?? 0x7ff0dc, besar: [1, 0.1], laju: 6, sebar: 2 }); bunyi.ambil(); cincin[ke].visible = false; if (o.dorong) { const a = this.g.antar && titik[ke + 1] ? titik[ke + 1].clone().sub(this.g.pos).normalize() : this.depan(); this.g.vel.addScaledVector(a, o.dorong); } o.saat?.(ke); ke++; lama = 0;
    });
    await this.tunggu(() => ke >= titik.length); henti(); this.tuju = null; for (const m of cincin) this.angkat(m);
  }
  /** Titik-titik berjalan dari a ke b, sedikit berkelok, mengikuti tinggi pasir. */
  protected lintasan(a: [number, number], b: [number, number], n: number, kelok = 7, naik = 7) { const dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz) || 1; return Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, s = sin(u * PI * 3) * kelok * (u < 1 ? 1 : 0), p = pasir(a[0] + dx * u - (dz / l) * s, a[1] + dz * u + (dx / l) * s, naik); p.y = min(p.y, -4); return p; }); }
  /** Cahaya kilat dan bunyi kamera. */
  protected jepret() { bunyi.jepret(); this.ui.kilat(); }
  /** Kamera mendekat ke yang baru dipotret, supaya anak melihat hasil fotonya. */
  protected async lihatDekat(p: THREE.Vector3, jauh: number, lama = 2.6) { const a = this.g.pos.clone().sub(p).setY(0).normalize(); if (a.lengthSq() < 0.1) a.set(1, 0, 0); const dari = p.clone().addScaledVector(a, jauh * 0.25).add(V(a.z * jauh, jauh * 0.2, -a.x * jauh)); dari.y = max(dari.y, tinggi(dari.x, dari.z) + 1.5); void this.sorot(dari, p, lama); await this.jeda(lama + 0.1); }
  /** Parkir kapal di samping sesuatu, sedikit menyerong supaya badannya tidak menutupi. */
  protected async parkir(p: THREE.Vector3, jauh: number, naik: number, serong = 0.42) { const a = this.g.pos.clone().sub(p).setY(0); if (a.lengthSq() < 1) a.set(0, 0, 1); a.normalize(); const ke = p.clone().addScaledVector(a, jauh); ke.y = max(ke.y + naik, tinggi(ke.x, ke.z) + 3); const yaw = atan2(-a.x, -a.z) + serong; let u = 0; this.g.antar = false; const henti = this.tiap((dt) => { u += dt; const k = 1 - exp(-3.2 * dt); this.g.vel.set(0, 0, 0); this.g.pos.lerp(ke, k); this.g.yaw += sudut(yaw - this.g.yaw) * k; }); await this.tunggu(() => u > 1.8); henti(); }
  protected goyang(k: number) { this.guncang = max(this.guncang, k); }
  protected get percik() { return this.g.eks.percik; }
  /** Adegan pendek: kamera lepas dari kapal dan melihat ke tempat lain. */
  protected async sorot(dari: THREE.Vector3, lihat: THREE.Vector3, lama: number) { if (this.mati) return; this.ui.tampilHud(false); this.g.bioskop = { dari, lihat }; await this.jeda(lama); this.g.bioskop = null; this.ui.tampilHud(true); this.g.tampilMisi(); }
  /** Halaman jurnal yang didapat dari cerita. */
  protected catat(id: IdBiota) { this.hidup(); return this.g.catatBiota(id); }

  // ---------- dipanggil mesin ----------
  perbarui(dt: number, jalan: boolean) {
    if (jalan) { for (const f of [...this.kerja]) f(dt, WAKTU.value); const d = this.tunggu_; if (d.length) { this.tunggu_ = []; for (const x of d) if (x.cek()) x.ok(); else this.tunggu_.push(x); } }
    this.guncang *= exp(-1.5 * dt); for (const a of this.aktor) a.gambar(dt);
  }
  /** Bersihkan panggung di antara dua bagian. */
  bersih() {
    this.tugas = "Radio Nenek berbunyi. Dengarkan dulu, ya."; this.isi = this.dari = 0; this.kerja.clear(); this.tunggu_ = []; this.pindaian.clear(); this.saatPindai = this.saatBangkai = null; this.spot.length = 0; this.gema = []; this.tuju = null; this.aksi = this.bidik = null; this.cari = null; this.tegang = false; this.gelap = this.guncang = 0; if (this.g.bioskop) { this.g.bioskop = null; this.ui.tampilHud(true); } this.ui.ukuran(null);
    for (const o of this.benda) buang(o); this.benda.clear(); for (const a of this.aktor) a.buang(); this.aktor.clear();
  }
}

