// Ekspedisi 6, Tim Siaga: memasang alat ukur, mengungsikan hewan, menembus hujan batu, lari dari lava, lalu melihat tanah baru.
import * as THREE from "three";
import { cariBiota, type IdBiota } from "./biota";
import { GUNUNG } from "./cerita-ekspedisi-2";
import { Lakon, V, pasir, type Aktor } from "./lakon";
import { gelang } from "./model-ekspedisi";
import { alatUkur, batuPanas, gerbangAman, gunung, lavaBantal } from "./model-ekspedisi-2";
import { bunyi } from "./suara";

const { sin, cos, max, min, hypot, random } = Math, jepit = THREE.MathUtils.clamp;
const PUNCAK: [number, number] = [-262, 150], AMAN: [number, number] = [-215, 62], KECIL: [number, number] = [-301, 160], TIKUNG: [number, number] = [-300, 104], R = 24, T = 19;

export class Gunung extends Lakon {
  private api!: THREE.Sprite;
  async bagian(k: number) { this.pasangGunung(k); await [this.getaran, this.mengungsi, this.hujan, this.lava, this.tanah][k].call(this); }

  /** Gunungnya selalu ada. Kapal didorong pelan ke luar supaya tidak menembus lerengnya. */
  private pasangGunung(k: number) {
    const p = pasir(...PUNCAK), { g, m, api } = gunung(R, T); this.taruh(g, p); this.api = api; let u = 0; const panas = k === 4 ? 0.15 : k < 2 ? 0.45 : 1; if (k === 4) (m.material as unknown as THREE.MeshLambertMaterial).color.setHex(0xb9b2b4);
    this.tiap((dt, t) => {
      api.material.opacity = panas * (0.7 + sin(t * 3) * 0.2); u -= dt; if (u < 0) { u = k === 4 ? 0.9 : k < 2 ? 0.3 : 0.11; const q = p.clone().setY(p.y + T); this.percik.sembur(q, k > 1 && k < 4 ? 2 : 1, { jenis: "kepul", warna: k === 4 ? 0xc9d2d0 : 0x3c3436, besar: [2, 8], laju: 2.4, naik: 3.4, lama: 3.2 }); if (k > 1 && k < 4) this.percik.sembur(q, 1, { jenis: "kilau", warna: 0xff8a3c, besar: [1.6, 0.2], laju: 7, naik: 6, lama: 1.8 }); }
      const s = this.g.pos, dx = s.x - p.x, dz = s.z - p.z, d = hypot(dx, dz) || 1, tinggi = s.y - p.y, luar = R * (0.2 + 0.82 * (1 - jepit(tinggi / T, 0, 1)) ** 1.5) + 2.5; if (tinggi < T + 1.5 && d < luar) { s.x += (dx / d) * (luar - d) * min(1, dt * 6); s.z += (dz / d) * (luar - d) * min(1, dt * 6); }
    });
  }
  private gempa(k: number) { bunyi.gempa(); this.goyang(k); for (let i = 0; i < 5; i++) { const a = random() * 6.28, r = 6 + random() * 12; this.percik.sembur(pasir(this.g.pos.x + cos(a) * r, this.g.pos.z + sin(a) * r, 0.4), 3, { jenis: "kepul", warna: 0xcbb68a, besar: [1, 4], naik: 1.6, lama: 1.8 }); } }

  /** Bagian 1: tiga alat ukur, tiga gempa yang makin kuat. */
  private async getaran() {
    this.gelap = 0.25; await this.dialog(GUNUNG.buka); const tempat: [number, number][] = [[-226, 142], [-262, 112], [-300, 146]], tugas = "Pasang alat ukur di dekat lingkaran merah."; this.misi(tugas, 0, 3); let kuat = 0.15; const jarum = this.tiap((_, t) => this.ui.ukuran("Getaran", jepit(kuat + sin(t * 9) * 0.05 + this.guncang * 0.25, 0, 1), "panas"));
    for (const [i, [x, z]] of tempat.entries()) {
      const p = pasir(x, z), atas = pasir(x, z, 4), tanda = this.taruh(gelang(0xff6a50, 3), pasir(x, z, 1)); let pasang = false; await this.datangi(atas, "Tempat alat ukur", 11); this.aksi = { teks: "Pasang", siap: true, jalan: () => { pasang = true; } }; this.bidik = { p: atas, nama: "Pasang di sini", isi: 1, siap: true }; await this.tunggu(() => pasang); this.aksi = this.bidik = null; this.angkat(tanda);
      const a = alatUkur(); this.taruh(a.g, p); bunyi.besi(); this.percik.sembur(p, 14, { jenis: "kepul", warna: 0xcbb68a, besar: [0.8, 3] }); this.tiap((_, t) => { a.lampu.material.opacity = sin(t * 5 + i) > 0 ? 1 : 0.15; }); kuat = 0.3 + i * 0.25; this.misi(tugas, i + 1, 3); if (i < 2) this.kata(GUNUNG.alat[i], 3200); await this.jeda(1.8); this.gempa(0.8 + i * 0.5); if (i === 0) this.kata(GUNUNG.gempa, 2800); await this.jeda(1.2);
    }
    const p = pasir(...PUNCAK); void this.sorot(p.clone().add(V(34, 13, 34)), p.clone().add(V(0, 14, 0)), 3.6); this.gempa(1.4); await this.jeda(3.7); jarum(); this.ui.ukuran(null); await this.dialog(GUNUNG.hasil);
  }

  /** Bagian 2: tiga hewan dipanggil satu per satu, lalu semuanya mengekor ke gerbang. */
  private async mengungsi() {
    this.gelap = 0.4; this.taruh(gerbangAman(), pasir(...AMAN)).rotation.y = -0.5; await this.dialog(GUNUNG.ungsi); this.tegang = true; const daftar: { id: IdBiota; x: number; z: number; naik: number; s: number; n: number }[] = [{ id: "penyu", x: -228, z: 130, naik: 5, s: 1, n: 2 }, { id: "kupu", x: -262, z: 116, naik: 4, s: 1.6, n: 4 }, { id: "dugong", x: -298, z: 128, naik: 4.5, s: 1.1, n: 1 }], ikut: Aktor[] = [], tugas = "Dekati hewan, lalu tekan Panggil."; this.misi(tugas, 0, 3); this.diperankan = "dugong";
    const kawanan = daftar.map((d) => Array.from({ length: d.n }, (_, i) => this.peran(d.id, d.s, pasir(d.x + (i % 2) * 3.4, d.z + Math.floor(i / 2) * 3.4, d.naik), i))); let gempa = 9, tegur = 0, tiba = false; const g = pasir(...AMAN, 5); const jejak: THREE.Vector3[] = [];
    this.tiap((dt, t) => {
      tegur -= dt; if ((gempa -= dt) < 0) { gempa = 11 + random() * 5; this.gempa(0.8); } if (!jejak.length || jejak[0].distanceTo(this.g.pos) > 1.2) { jejak.unshift(this.g.pos.clone()); jejak.length = min(jejak.length, 40); }
      ikut.forEach((a, i) => { const q = tiba ? g.clone().add(V(cos(i) * 8, 1, sin(i) * 8)) : (jejak[min(jejak.length - 1, 5 + i * 3)] ?? this.g.pos).clone(); q.x += sin(t * 0.8 + i * 2) * 1.6; q.y += cos(t + i) * 0.8; q.z += cos(t * 0.7 + i) * 1.6; a.ke(q, min(24, 7 + this.jarak(a.pos) * 0.35), dt); a.cepat = 1.2; }); kawanan.flat().forEach((a, i) => { if (!ikut.includes(a)) { a.pos.y += cos(t * 1.3 + i) * dt * 0.4; a.t.rotation.y += dt * 0.25; } });
      const jauh = ikut.find((a) => this.jarak(a.pos) > 36); if (jauh && tegur < 0) { tegur = 9; this.kata(GUNUNG.tertinggal, 2600); }
    });
    for (const [i, d] of daftar.entries()) { const p = kawanan[i][0].pos; let panggil = false; await this.datangi(p, cariBiota(d.id).nama, 12); this.aksi = { teks: "Panggil", siap: true, jalan: () => { panggil = true; } }; this.bidik = { p, nama: "Panggil!", isi: 1, siap: true }; await this.tunggu(() => panggil); this.aksi = this.bidik = null; bunyi.panggil(); this.percik.sembur(p, 12, { jenis: "kilau", warna: 0xffe27a, besar: [0.9, 0.1], naik: 1.4 }); ikut.push(...kawanan[i]); this.misi(tugas, i + 1, 3); this.kata(GUNUNG.ikut[i], 3000); await this.jeda(1.6); }
    this.misi("Antar mereka ke gerbang aman."); this.kata(GUNUNG.antar, 3200); this.tuju = { p: g, nama: "Gerbang aman", henti: 3, tempat: 6 }; await this.tunggu(() => this.jarak(g) < 12 && ikut.every((a) => this.jarak(a.pos) < 60)); tiba = true; await this.tunggu(() => ikut.every((a) => a.pos.distanceTo(g) < 14)); this.tuju = null; this.g.antar = false; bunyi.temu(); for (const id of ["penyu", "kupu", "dugong"] as const) await this.catat(id); await this.dialog(GUNUNG.kurang);
  }

  /** Bagian 3: batu panas jatuh ke tempat kapal akan berada. Lingkaran merah memberi tanda lebih dulu. */
  private async hujan() {
    this.gelap = 1.15; this.taruh(gerbangAman(), pasir(...AMAN)).rotation.y = -0.5; await this.kembaliKe(pasir(...AMAN, 5), "Gerbang aman", 50); const kecil = this.peran("dugong", 0.6, pasir(...KECIL, 2), 0.7), p0 = pasir(...PUNCAK); this.diperankan = "dugong"; void this.sorot(p0.clone().add(V(44, 12, -44)), p0.clone().add(V(0, 15, 0)), 3.4); bunyi.letus(); this.goyang(2); this.percik.sembur(p0.clone().setY(p0.y + T), 50, { jenis: "kilau", warna: 0xff7a2c, besar: [3, 0.3], laju: 14, naik: 9, lama: 2.6 }); await this.jeda(3.5); await this.dialog(GUNUNG.meletus); this.tegang = true;
    let waktu = 1.5, kebal = 0, hitung = 0, ramai = true; const batu: { g: THREE.Group; tanda: THREE.Mesh; p: THREE.Vector3; u: number }[] = [];
    this.tiap((dt) => {
      waktu -= dt; kebal -= dt; if (waktu < 0 && ramai) { waktu = 1 + random() * 0.6; const pas = hitung++ % 3 === 0, p = this.g.pos.clone().addScaledVector(this.g.vel, pas ? 1.5 : 1.2).add(V((random() - 0.5) * (pas ? 3 : 20), 0, (random() - 0.5) * (pas ? 3 : 20))); p.y = max(p.y, pasir(p.x, p.z).y + 1.5); const g = this.taruh(batuPanas(), V(p.x, p.y + 30, p.z)); g.scale.setScalar(1 + random() * 0.6); batu.push({ g, tanda: this.taruh(gelang(0xff4030, 3), p), p, u: 0 }); bunyi.detak(); }
      for (let i = batu.length - 1; i >= 0; i--) { const b = batu[i]; b.u += dt / 1.9; b.g.position.y = b.p.y + 30 * (1 - b.u * b.u); b.g.rotation.x += dt * 3; b.g.rotation.z += dt * 2; b.tanda.scale.setScalar(1.5 - 0.5 * min(1, b.u)); if (b.g.position.y > -0.5) b.g.visible = false; else b.g.visible = true; if (b.u < 1) continue; this.percik.sembur(b.p, 12, { jenis: "kepul", warna: 0x5a4a48, besar: [1, 4], laju: 5 }); this.percik.sembur(b.p, 8, { jenis: "kilau", warna: 0xff8a3c, besar: [1.2, 0.1], laju: 7 }); if (this.jarak(b.p) < 3.6 && kebal < 0) { kebal = 4; bunyi.besi(); this.goyang(1.5); this.g.vel.multiplyScalar(0.2).add(V((random() - 0.5) * 12, 3, (random() - 0.5) * 12)); this.kata(GUNUNG.kena, 2600); } this.angkat(b.g); this.angkat(b.tanda); batu.splice(i, 1); }
    });
    const jalan: [number, number][] = [[-244, 84], [-272, 92], TIKUNG, [-312, 130]], tugas = "Terobos hujan batu, hindari lingkaran merah!"; this.misi(tugas, 0, 5); for (const [i, [x, z]] of jalan.entries()) { await this.datangi(pasir(x, z, 7), "Anak dugong", 12); this.misi(tugas, i + 1, 5); if (i === 1) this.kata(GUNUNG.separuh, 2800); } await this.datangi(kecil.pos, "Anak dugong", 14); ramai = false; this.misi(tugas, 5, 5); await this.tunggu(() => !batu.length); await this.dialog(GUNUNG.ketemu);
    let panggil = false; this.aksi = { teks: "Panggil", siap: true, jalan: () => { panggil = true; } }; this.bidik = { p: kecil.pos, nama: "Panggil!", isi: 1, siap: true }; await this.tunggu(() => panggil); this.aksi = this.bidik = null; bunyi.panggil(); this.percik.sembur(kecil.pos, 14, { jenis: "kilau", warna: 0xffe27a, besar: [0.9, 0.1], naik: 1.4 }); let s = 0; const henti = this.tiap((dt) => { s += dt; kecil.ke(this.g.pos.clone().addScaledVector(this.depan(), 4), 9, dt); }); await this.tunggu(() => s > 2.4); henti();
  }

  /** Bagian 4: lava selalu tampak hampir menyusul, tapi melambat kalau anak tertinggal. */
  private async lava() {
    this.gelap = 1.25; this.taruh(gerbangAman(), pasir(...AMAN)).rotation.y = -0.5; await this.kembaliKe(pasir(...KECIL, 5), "Anak dugong", 45); const kecil = this.peran("dugong", 0.6, this.g.pos.clone().add(V(2, -1, 2))), induk = this.peran("dugong", 1.1, pasir(AMAN[0] + 4, AMAN[1] - 9, 4)); this.diperankan = "dugong"; this.gempa(1.6); await this.dialog(GUNUNG.lava); this.tegang = true;
    const titik = [...this.lintasan([this.g.pos.x, this.g.pos.z], TIKUNG, 6, 3, 8), ...this.lintasan(TIKUNG, AMAN, 11, 9, 8)], n = titik.length, awal = this.g.pos.clone(), rute = [awal, ...titik], panjang: number[] = [0]; for (let i = 1; i < rute.length; i++) panjang.push(panjang[i - 1] + rute[i].distanceTo(rute[i - 1])); const total = panjang[n];
    const di = (s: number) => { let i = 1; while (i < n && panjang[i] < s) i++; return rute[i - 1].clone().lerp(rute[i], jepit((s - panjang[i - 1]) / (panjang[i] - panjang[i - 1] || 1), 0, 1)); }; const tugas = "Lewati lingkaran cahaya, bawa si kecil pergi!"; this.misi(tugas, 0, n);
    let muka = -26, kapalS = 0, gumpal = -26, bicara = false, letus = 4;
    const henti = this.tiap((dt, t) => {
      let dekat = 1e9; for (let s = max(0, kapalS - 12); s <= min(total, kapalS + 30); s += 2) { const d = di(s).distanceTo(this.g.pos); if (d < dekat) { dekat = d; kapalS = s; } } const jeda = kapalS - muka; muka = min(total - 16, muka + dt * (jeda > 34 ? 17 : jeda > 18 ? 9 : jeda > 11 ? 3 : 0.4)); this.ui.ukuran("Panas", jepit(1.25 - jeda / 40, 0.05, 1), "panas"); if (jeda < 14 && !bicara) { bicara = true; this.kata(GUNUNG.panas, 2800); }
      while (muka - gumpal > 3.6) { gumpal += 3.6; if (gumpal < 0) continue; const q = di(gumpal), m = this.taruh(lavaBantal(7, 6.5, true), pasir(q.x, q.z, -0.3)); m.rotation.y = gumpal; m.scale.setScalar(0.1); let u = 0; const tumbuh = this.tiap((e) => { u = min(1, u + e); m.scale.setScalar(0.1 + 1.15 * u); if (u >= 1) tumbuh(); }); this.percik.sembur(pasir(q.x, q.z, 1.5), 8, { jenis: "kepul", warna: 0x4a3a38, besar: [1.6, 6], naik: 2.4, lama: 2.2 }); this.percik.sembur(pasir(q.x, q.z, 1), 8, { jenis: "kilau", warna: 0xff7a2c, besar: [2, 0.2], laju: 5, naik: 3 }); }
      if ((letus -= dt) < 0) { letus = 5 + random() * 3; bunyi.gempa(); this.goyang(0.9); } const q = this.g.pos.clone().addScaledVector(this.depan(), -5).add(V(sin(t * 2) * 1.5, -0.6, cos(t * 2) * 1.5)); kecil.ke(q, 30, dt, 5); kecil.cepat = 1.7; induk.pos.y += sin(t * 1.4) * dt * 0.4; induk.hadap(this.g.pos.clone().sub(induk.pos), dt);
    });
    await this.jalur(titik, "Lingkaran cahaya", { warna: 0xffd23f, r: 4.3, dorong: 9, saat: (i) => { this.misi(tugas, i + 1, n); if (i === n - 4) this.kata(GUNUNG.celah, 3000); } }); henti(); this.ui.ukuran(null); this.tegang = false; this.gelap = 0.3; bunyi.misi();
    const p = induk.pos.clone(); const peluk = this.tiap((dt, t) => { kecil.ke(induk.pos.clone().add(V(sin(t * 1.5) * 2.6, 0.6, cos(t * 1.5) * 2.6)), 9, dt); kecil.cepat = 1.2; }); void this.sorot(p.clone().add(V(9, 3.5, 9)), p, 3.8); await this.jeda(3.9); peluk(); await this.dialog(GUNUNG.lolos);
  }

  /** Bagian 5: lava jadi batu, dan kehidupan mulai datang. */
  private async tanah() {
    await this.kembaliKe(pasir(-262, 108, 8), "Gunung api", 70); await this.dialog(GUNUNG.tenang); const tempat: [number, number][] = [[-292, 118], [-262, 106], [-236, 122]], tugas = "Pindai tiga hal baru di kaki gunung."; for (let i = 0; i < 5; i++) { const q = pasir(-302 + i * 17, 112 + sin(i * 2) * 6, -0.3); this.taruh(lavaBantal(9, 7.5, false), q).rotation.y = i; }
    const ikan = Array.from({ length: 5 }, (_, i) => this.peran(i % 2 ? "kupu" : "badut", 1.1, pasir(tempat[1][0] + i, tempat[1][1], 3))), hangat = pasir(...tempat[2], 1); this.taruh(lavaBantal(8, 4, true), pasir(...tempat[2], -0.6)); let u = 0; this.misi(tugas, 0, 3); this.tiap((dt, t) => { ikan.forEach((a, i) => a.ke(pasir(tempat[1][0] + cos(t * 0.6 + i * 1.3) * 4, tempat[1][1] + sin(t * 0.6 + i * 1.3) * 4, 3 + sin(t + i)), 3, dt)); u -= dt; if (u < 0) { u = 0.16; this.percik.sembur(hangat, 1, { jenis: "gelembung", warna: 0xe8fbff, besar: [0.3, 0.8], naik: 4, lama: 2.4, sebar: 1.6 }); } });
    let n = 0; await Promise.all(tempat.map(async ([x, z], i) => { await this.pindai(pasir(x, z, 2.4), "Hal baru!", 15); this.misi(tugas, ++n, 3); bunyi.temu(); await this.dialog([GUNUNG.baru[i]]); })); this.api.material.opacity = 0; await this.dialog(GUNUNG.akhir);
  }
}
