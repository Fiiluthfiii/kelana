// Panggilan radio: misi pendek yang selalu berganti dan muncul di sekitar kapal. Tidak ada habisnya, tidak pernah kalah.
import { BIOTA, type IdBiota } from "./biota";
import { JENIS_RADIO, RADIO, type JenisRadio } from "./cerita-ekspedisi-2";
import type { Game } from "./game";
import { Lakon, V, pasir } from "./lakon";
import { gelang, pelampungTanda } from "./model-ekspedisi";
import { karang, paketObat, sampahLaut } from "./model-ekspedisi-2";
import { bunyi } from "./suara";

const { sin, cos, max, min, hypot, random, PI } = Math;

export class Radio extends Lakon {
  constructor(g: Game, readonly jenis: JenisRadio) { super(g); }
  async bagian() { const N = RADIO[this.jenis]; await this.dialog([N.buka]); await this[this.jenis](N.tengah); }

  /** Titik acak di sekitar kapal yang masih di laut dangkal dan di dalam dunia. */
  private titik(jauh: number, naik: number, dari = this.g.pos) { for (let i = 0; i < 40; i++) { const a = random() * 2 * PI, r = jauh * (0.75 + random() * 0.5), x = dari.x + cos(a) * r, z = dari.z + sin(a) * r; if (x > -520 && x < -45 && hypot((x - 105) / 620, z / 290) < 1) { const p = pasir(x, z, naik); if (p.y - naik > -48 && p.y < -3) return p; } } return pasir(-150 + random() * 40, 40 + random() * 40, naik); }

  private async tebak(kata: string[]) {
    const atas = this.g.batas() - 2, dekat = (id: IdBiota) => this.g.keBiota(id).p.distanceTo(this.g.pos), bisa = BIOTA.filter((b) => this.g.keBiota(b.id).p.y > atas), baru = bisa.filter((b) => !this.g.kenal(b.id)), pilihan = (baru.length >= 3 ? baru : bisa).sort((a, b) => dekat(a.id) - dekat(b.id)).slice(0, 12).sort(() => random() - 0.5).slice(0, 3);
    for (const [i, b] of pilihan.entries()) {
      this.cari = b.id; this.misi(b.petunjuk, i, 3); this.kata(b.petunjuk, 8000); let lama = 0; const henti = this.tiap((dt) => { lama += dt; if (lama > 22) this.tuju = { ...this.g.keBiota(b.id), nama: "Coba ke sini" }; });
      for (;;) { const id = await this.biotaBerikut(); if (id === b.id) break; bunyi.salah(); this.kata(kata[2], 3600); lama = max(lama, 14); } henti(); this.tuju = null; this.cari = null; this.g.antar = false; bunyi.temu(); this.misi(b.petunjuk, i + 1, 3); if (i < 2) { this.kata(kata[i], 2600); await this.jeda(2.4); }
    }
  }

  private async sampah(kata: string[]) {
    const pusat = this.titik(45, 7), n = 8, isi = Array.from({ length: n }, (_, i) => { const a = i * 2.4, r = 6 + i * 2.6, p = pasir(pusat.x + cos(a) * r, pusat.z + sin(a) * r, 3 + random() * 7); p.y = min(p.y, -2.5); const m = this.taruh(sampahLaut(i), p); m.scale.setScalar(1.5); return { m, p, ada: true, f: i }; }), tugas = "Lewati sampahnya untuk mengambilnya."; let dapat = 0; this.misi(tugas, 0, n);
    const henti = this.tiap((dt, t) => { let s: (typeof isi)[0] | null = null; for (const x of isi) { if (!x.ada) continue; x.m.position.set(x.p.x + sin(t * 0.5 + x.f) * 0.8, x.p.y + sin(t * 0.8 + x.f) * 0.5, x.p.z); x.m.rotation.x += dt * 0.5; x.m.rotation.y += dt * 0.7; if (this.jarak(x.m.position) < 4.2) { x.ada = false; this.angkat(x.m); bunyi.ambil(); this.percik.sembur(x.p, 10, { jenis: "gelembung", warna: 0xe8fbff, besar: [0.3, 0.8], naik: 2 }); this.misi(tugas, ++dapat, n); if (dapat === n / 2) this.kata(kata[0], 2600); continue; } if (!s || this.jarak(x.p) < this.jarak(s.p)) s = x; } this.tuju = s && { p: s.m.position, nama: "Sampah", henti: 0.5, tempat: 1 }; });
    await this.tunggu(() => dapat >= n); henti(); this.tuju = null;
  }

  private async balap(kata: string[]) {
    const m = this.titik(30, 9), a = random() * 2 * PI, sudut = Array.from({ length: 14 }, (_, i) => { const u = a + (i / 14) * 2 * PI, r = 34 + sin(u * 3) * 9, p = pasir(m.x + cos(u) * r, m.z + sin(u) * r, 8 + sin(u * 2) * 3); p.y = min(p.y, -4); return p; }), lumba = this.peran("lumba", 1, this.g.pos.clone().add(V(5, 0, 5))); this.diperankan = "lumba"; let ke = 0, maju = 0, tegur = false; const n = sudut.length, tugas = "Lewati semua lingkaran cahaya."; this.misi(tugas, 0, n); this.tegang = true;
    const henti = this.tiap((dt, t) => { const p = sudut[min(n - 1, Math.floor(maju))].clone().add(V(sin(t * 2) * 2, 2 + sin(t * 3) * 1.5, cos(t * 2) * 2)), sisa = lumba.ke(p, maju - ke > 1 ? 5 : ke - maju > 1 ? 24 : 15, dt, 3); lumba.cepat = 1.7; if (sisa < 6 && maju < n - 1) maju++; if (maju > ke + 1 && !tegur && ke > 2) { tegur = true; this.kata(kata[0], 2600); } });
    await this.jalur(sudut, "Lingkaran cahaya", { warna: 0x7ff0dc, r: 4.2, dorong: 8, saat: (i) => { ke = i + 1; this.misi(tugas, ke, n); } }); henti(); this.tegang = false; bunyi.panggil(); let s = 0; const lompat = this.tiap((dt, t) => { s += dt; lumba.ke(this.g.pos.clone().add(V(cos(t * 2.4) * 6, sin(t * 4) * 3, sin(t * 2.4) * 6)), 18, dt, 4); }); await this.tunggu(() => s > 2.6); lompat();
  }

  private async anak(kata: string[]) {
    const p = this.titik(70, 6), anak = this.peran("lumba", 0.55, p); this.diperankan = "lumba"; const tugas = "Ikuti suara anak lumba-lumba."; this.misi(tugas); let bunyi_ = 0, lama = 0; const gerak = this.tiap((_, t) => { anak.pos.y = p.y + sin(t) * 0.6; anak.t.rotation.y += 0.008; }), cari = this.tiap((dt) => { lama += dt; bunyi_ -= dt; if (bunyi_ < 0) { bunyi_ = 4; bunyi.panggil(); this.gema = [{ p, nama: "Suara kecil" }]; } else if (bunyi_ < 1.8) this.gema = []; if (lama > 25) this.tuju = { p, nama: "Suara kecil", henti: 8 }; });
    await this.tunggu(() => this.jarak(p) < 13); cari(); gerak(); this.gema = []; this.tuju = null; this.g.antar = false; bunyi.temu(); this.kata(kata[0], 4200); const rumah = this.titik(80, 9, p), keluarga = [0, 1, 2].map((i) => this.peran("lumba", 1 - i * 0.1, rumah.clone().add(V(i * 3, 0, 0)))); this.misi("Antar dia ke kawanannya."); let selesai = false;
    this.tiap((dt, t) => { keluarga.forEach((a, i) => a.ke(rumah.clone().add(V(cos(t * 0.6 + i * 2.1) * 6, sin(t + i) * 1.4, sin(t * 0.6 + i * 2.1) * 6)), 7, dt)); anak.ke(selesai ? rumah.clone().add(V(cos(t * 1.4) * 4, sin(t * 2), sin(t * 1.4) * 4)) : this.jarak(anak.pos) > 30 ? anak.pos : this.g.pos.clone().addScaledVector(this.depan(), -3).add(V(3, 0, 0)), selesai ? 9 : 14, dt); if (!selesai) this.tuju = this.jarak(anak.pos) > 24 ? { p: anak.pos, nama: "Dia tertinggal", henti: 8, tempat: 9 } : { p: rumah, nama: "Kawanan", henti: 6, tempat: 7 }; });
    await this.tunggu(() => this.jarak(rumah) < 13 && anak.pos.distanceTo(rumah) < 26); selesai = true; this.tuju = null; this.g.antar = false; bunyi.panggil(); this.percik.sembur(rumah, 20, { jenis: "kilau", warna: 0xffd75e, besar: [1, 0.1], laju: 5 }); await this.jeda(3);
  }

  private async paket(kata: string[]) {
    const p = this.titik(75, 0.9), m = this.taruh(paketObat(), p); m.rotation.set(0.3, random() * 6, 0.2); this.misi("Cari paket obat dengan pelacakmu."); const henti = this.pelacak("Pelacak", () => p, 80), bantu = this.bantuan(() => p, "Paket obat", 30); await this.pindai(p, "Paket obat!", 14); henti(); bantu(true); this.g.antar = false; bunyi.temu(); this.kata(kata[0], 3600);
    this.bawa(m); const t = this.titik(75, 0, p); t.y = -3.5; const a = this.taruh(pelampungTanda(), t.clone().setY(-1)); this.tiap((_, s) => { a.position.y = -1 + sin(s * 1.6) * 0.25; }); this.misi("Antar paketnya ke pelampung merah."); await this.datangi(t, "Pelampung merah", 8); let naik = false; this.aksi = { teks: "Serahkan", siap: true, jalan: () => { naik = true; } }; this.bidik = { p: t, nama: "Serahkan", isi: 1, siap: true }; await this.tunggu(() => naik); this.aksi = this.bidik = null; bunyi.misi(); this.percik.sembur(t, 24, { jenis: "gelembung", warna: 0xe8fbff, besar: [0.4, 1.2], naik: 3 }); await this.jeda(1.6);
  }

  private async karang(kata: string[]) {
    const c = this.titik(40, 0), n = 5, tempat = Array.from({ length: n }, (_, i) => pasir(c.x + cos(i * 1.26) * 11, c.z + sin(i * 1.26) * 11)), tugas = "Tanam bibit karang di dalam lingkaran."; this.misi(tugas, 0, n);
    for (const [i, p] of tempat.entries()) {
      const tanda = this.taruh(gelang(0xffd23f, 2.4), p.clone().add(V(0, 0.5, 0))), bibit = karang(i), lepas = this.bawa(bibit); bibit.scale.setScalar(0.42); let tanam = false; await this.datangi(p.clone().add(V(0, 4, 0)), "Tempat menanam", 7); this.aksi = { teks: "Tanam", siap: true, jalan: () => { tanam = true; } }; this.bidik = { p: p.clone().add(V(0, 1, 0)), nama: "Tanam di sini", isi: 1, siap: true }; await this.tunggu(() => tanam); this.aksi = this.bidik = null; lepas(); this.angkat(tanda); bibit.position.copy(p); bunyi.ambil(); this.percik.sembur(p, 12, { jenis: "kilau", warna: 0xff9ecb, besar: [0.9, 0.1], naik: 2 }); let u = 0; const tumbuh = this.tiap((dt) => { u = min(1, u + dt / 1.6); bibit.scale.setScalar(0.42 + 0.9 * u); if (u >= 1) tumbuh(); }); this.misi(tugas, i + 1, n); if (i === 2) this.kata(kata[0], 2600);
    }
    await this.jeda(1.8);
  }
}
/** Panggilan berikutnya, tidak pernah sama dengan dua yang terakhir. */
const baru: JenisRadio[] = [];
export function undiRadio() { const j = JENIS_RADIO.filter((x) => !baru.includes(x)), k = j[Math.floor(random() * j.length)]; baru.push(k); if (baru.length > 3) baru.shift(); return k; }
