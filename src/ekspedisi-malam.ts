// Ekspedisi 4, Penjelajah Malam: jejak plankton, memotret hewan pemalu, main patung dengan hiu perawat, pesta manta, lalu berpacu dengan fajar.
import * as THREE from "three";
import { cariBiota } from "./biota";
import { MALAM } from "./cerita-ekspedisi-2";
import { LAPANG } from "./dunia";
import { Lakon, V, pasir } from "./lakon";
import { gelang, perkemahan, sarang } from "./model-ekspedisi";
import { bunyi } from "./suara";
import { album } from "./ui-ekspedisi";

const { sin, cos, max, min } = Math, jepit = THREE.MathUtils.clamp;
const AWAL: [number, number] = [-128, 112], GUA = () => pasir(-226, 160, 2.4), PESTA = V(-150, -17, 172), KEMAH = () => pasir(LAPANG.kemah[0], LAPANG.kemah[1], 6);
type Pemalu = keyof typeof MALAM.foto;

export class Malam extends Lakon {
  async bagian(k: number) { await [this.jejak, this.senyap, this.gua, this.manta, this.fajar][k].call(this); }

  /** Butir plankton yang menyala di sekitar kapal selama ia bergerak. */
  private plankton() { let u = 0; this.tiap((dt) => { u -= dt * (0.6 + this.laju() * 0.5); if (u > 0) return; u = 1; const p = this.g.pos.clone().addScaledVector(this.depan(), 2 + Math.random() * 7); p.x += (Math.random() - 0.5) * 9; p.y += (Math.random() - 0.5) * 6; p.z += (Math.random() - 0.5) * 9; this.percik.sembur(p, 2, { jenis: "kilau", warna: Math.random() < 0.5 ? 0x59e6ff : 0x7dffc8, besar: [0.7, 0.1], laju: 0.7, lama: 2.2 }); }); }

  /** Bagian 1: jejak cahaya yang menyala saat dilewati. */
  private async jejak() {
    this.gelap = 0.7; await this.dialog(MALAM.buka.slice(0, 2)); this.gelap = 1.9; this.plankton(); this.misi("Datangi laut yang menyala."); await this.datangi(pasir(...AWAL, 8), "Cahaya aneh", 26); await this.dialog(MALAM.buka.slice(2));
    const titik = this.lintasan(AWAL, [-172, 138], 9, 9), tugas = "Ikuti jejak cahaya plankton."; this.misi(tugas, 0, 9);
    await this.jalur(titik, "Jejak cahaya", { warna: 0x59e6ff, r: 3.4, saat: (i) => { this.misi(tugas, i + 1, 9); if (i === 1 || i === 5) this.kata(MALAM.jejak[i === 1 ? 0 : 1], 4200); } });
  }

  /** Bagian 2: makin berisik mesinnya, makin mudah hewannya kaget. Mereka selalu keluar lagi. */
  private async senyap() {
    this.gelap = 1.9; this.plankton(); const tempat: [Pemalu, number, number, number, number][] = [["mandarin", -168, 142, 4.6, 3.4], ["kudalaut", -184, 124, 4.4, 4], ["kakatua", -200, 142, 2.6, 3.4]]; await this.kembaliKe(pasir(-168, 142, 5), "Rumah hewan malam", 60); await this.dialog(MALAM.senyap);
    for (const [i, [id, x, z, skala, naik]] of tempat.entries()) {
      const p = pasir(x, z, naik), a = this.peran(id, skala, p, i * 2); this.diperankan = id; let bising = 0, sembunyi = 0, dapat = false; const tugas = "Dekati pelan-pelan, lalu tekan Foto."; this.misi(tugas, i, 3); if (id === "kudalaut") a.tegak = true;
      const henti = this.tiap((dt, t) => {
        const d = this.jarak(p); this.tuju = d > 11 ? { p, nama: "Hewan malam", henti: 9, tempat: 10 } : null; a.pos.set(p.x + sin(t * 0.7) * 0.7, p.y + sin(t * 1.1) * 0.2, p.z + cos(t * 0.6) * 0.7); a.t.rotation.y += dt * (id === "mandarin" ? 0.9 : 0.15); a.cepat = 0.6;
        if (sembunyi > 0) { sembunyi -= dt; a.muncul = false; this.aksi = this.bidik = null; if (sembunyi <= 0) { a.muncul = true; bising = 0; this.percik.sembur(p, 6, { jenis: "kepul", warna: 0xb8ab88, besar: [0.8, 2] }); } return; }
        bising = jepit(bising + dt * (d < 34 ? (this.laju() > 9 ? (this.laju() - 7.5) * 0.12 : -0.45) : -1), 0, 1); this.ui.ukuran("Suara mesin", bising, "panas");
        if (bising >= 1) { sembunyi = 4; bunyi.salah(); this.percik.sembur(p, 14, { jenis: "kepul", warna: 0xb8ab88, besar: [1, 3], laju: 4 }); this.kata(MALAM.kaget, 3800); return; }
        const siap = d < 13; this.bidik = d < 34 ? { p: a.pos, nama: siap ? "Foto sekarang!" : "Pelan-pelan", isi: jepit((34 - d) / 21, 0, 1), siap } : null; this.aksi = d < 34 ? { teks: "Foto", siap, jalan: () => { if (d < 13) dapat = true; else bunyi.salah(); } } : null;
      });
      await this.tunggu(() => dapat); henti(); this.aksi = this.bidik = this.tuju = null; this.g.antar = false; this.ui.ukuran(null); this.jepret(); this.misi(tugas, i + 1, 3); const diam = this.tiap((dt, t) => { a.pos.y = p.y + sin(t * 1.2) * 0.12; a.t.rotation.y += dt * 0.5; a.cepat = 0.7; }); await this.lihatDekat(a.pos, a.t.jari * skala * 2.6 + 1.6); diam(); await this.dialog([MALAM.foto[id]], undefined, this.ui.potret[id]); await this.catat(id); this.turunPanggung(a);
    }
  }

  /** Bagian 3: lampu merah, lampu hijau. Bergerak saat ditatap membuat hiunya mendekat, lalu ia kembali berjaga. */
  private async gua() {
    this.gelap = 1.95; const g = GUA(), rumah = this.taruh(sarang(), pasir(g.x, g.z)); rumah.scale.setScalar(2.1); rumah.rotation.y = 1.9; const jaga = V(g.x + 7, g.y + 4.5, g.z - 3), hiu = this.peran("hiuperawat", 1.7, jaga, 1.6); this.diperankan = "hiuperawat"; this.plankton(); const tanda = this.taruh(gelang(0x6dff9a, 3.2), jaga);
    const luar = pasir(-172, 178, 7); await this.kembaliKe(luar, "Jalan ke gua", 90); this.misi("Datangi jalan menuju gua."); await this.datangi(luar, "Jalan ke gua", 9); this.g.vel.multiplyScalar(0.2); await this.dialog(MALAM.gua); this.tegang = true;
    let keadaan: "maju" | "siap" | "diam" | "periksa" = "maju", waktu = 2.2, bicara = 0, gerak = 0, sampai = false, fotoSiap = false; const warna = (w: number) => (tanda.material as THREE.MeshBasicMaterial).color.setHex(w), tugas = (t: string) => this.misi(t);
    tugas("Maju pelan-pelan!"); this.kata(MALAM.maju, 2500);
    const henti = this.tiap((dt, t) => {
      const kapal = this.g.pos, d = this.jarak(jaga); waktu -= dt; tanda.position.copy(hiu.pos); tanda.scale.setScalar(1 + sin(t * 6) * 0.06);
      if (keadaan === "maju") { hiu.ke(V(jaga.x + sin(t * 0.7) * 4, jaga.y + sin(t) * 0.5, jaga.z + cos(t * 0.7) * 4), 3, dt); if (d < 15) { sampai = true; return; } this.tuju = { p: jaga, nama: "Gua", henti: 12, tempat: 13 }; if (waktu < 0) { keadaan = "siap"; waktu = 1.2; warna(0xffc53d); bunyi.detak(); this.tuju = null; this.g.antar = false; tugas("Siap-siap berhenti..."); } }
      else if (keadaan === "siap") { hiu.hadap(kapal.clone().sub(hiu.pos), dt, 5); if (waktu < 0) { keadaan = "diam"; waktu = 2.8; gerak = 0; warna(0xff4030); bunyi.alarm(); tugas("Diam! Jangan bergerak!"); if (bicara++ < 2) this.kata(MALAM.diam, 2600); } }
      else if (keadaan === "diam") { hiu.hadap(kapal.clone().sub(hiu.pos), dt, 5); if (this.laju() > 5 && waktu < 2) gerak += dt; if (gerak > 0.35) { keadaan = "periksa"; waktu = 3.4; bunyi.salah(); this.kata(MALAM.ketahuan, 3400); } else if (waktu < 0) { keadaan = "maju"; waktu = 1.8 + Math.random() * 0.8; warna(0x6dff9a); bunyi.temu(); tugas("Maju pelan-pelan!"); if (bicara < 3) this.kata(MALAM.maju, 2400); } }
      else { const q = kapal.clone().add(this.depan().multiplyScalar(8)); if (waktu > 1.2) hiu.ke(q.setY(kapal.y + 2.5), 13, dt, 3); else hiu.ke(jaga, 16, dt, 3); if (waktu > 1.4) this.g.vel.multiplyScalar(1 - min(1, dt * 3)); if (waktu < 0) { keadaan = "maju"; waktu = 2.4; warna(0x6dff9a); tugas("Maju pelan-pelan!"); } }
      this.bidik = { p: hiu.pos, nama: keadaan === "maju" ? "Maju!" : keadaan === "siap" ? "Siap-siap..." : "Diam!", isi: keadaan === "maju" ? jepit(1 - (d - 15) / 34, 0, 1) : 1, siap: keadaan === "maju", warna: keadaan === "maju" ? "hijau" : keadaan === "siap" ? undefined : "merah" };
    });
    await this.tunggu(() => sampai); henti(); this.tegang = false; this.tuju = null; this.g.antar = false; warna(0x6dff9a); tugas("Foto hiu perawat itu!"); this.kata(MALAM.dekatHiu, 3800);
    const foto = this.tiap((dt, t) => { hiu.ke(V(jaga.x + sin(t * 0.6) * 3, jaga.y - 0.6, jaga.z + cos(t * 0.6) * 3), 2, dt); tanda.position.copy(hiu.pos); this.bidik = { p: hiu.pos, nama: "Foto sekarang!", isi: 1, siap: true }; this.aksi = { teks: "Foto", siap: true, jalan: () => { fotoSiap = true; } }; }); await this.tunggu(() => fotoSiap); foto(); this.aksi = this.bidik = null; this.jepret(); await this.lihatDekat(hiu.pos, 8); await this.dialog(MALAM.fotoHiu, undefined, this.ui.potret.hiuperawat); await this.catat("hiuperawat");
  }

  /** Bagian 4: lampu mengundang plankton, plankton mengundang manta. Terlewat berarti ia berputar lagi. */
  private async manta() {
    this.gelap = 1.95; this.diperankan = "manta"; await this.kembaliKe(PESTA, "Tempat pesta manta", 50); this.misi("Datangi tempat pesta manta."); await this.datangi(PESTA, "Tempat pesta manta", 14); await this.dialog(MALAM.manta.slice(0, 1));
    let nyala = false; this.misi("Nyalakan lampu besarmu!"); this.aksi = { teks: "Nyalakan", siap: true, jalan: () => { nyala = true; } }; await this.tunggu(() => nyala); this.aksi = null; bunyi.lampu(); this.gelap = 1.6; let u = 0;
    this.tiap((dt) => { u -= dt; if (u < 0) { u = 0.09; const p = this.g.pos.clone().addScaledVector(this.depan(), 7); p.x += (Math.random() - 0.5) * 12; p.y += (Math.random() - 0.2) * 9; p.z += (Math.random() - 0.5) * 12; this.percik.sembur(p, 1, { jenis: "kilau", warna: 0xfff3c0, besar: [0.35, 0.2], laju: 0.6, lama: 2.6, naik: 0.3 }); } });
    await this.jeda(1.6); await this.dialog(MALAM.manta.slice(1)); const dua = [this.peran("manta", 1.5, PESTA.clone().add(V(80, 5, 80))), this.peran("manta", 1.15, PESTA.clone().add(V(90, 5, 60)))], tugas = "Tunggu manta lewat di dekatmu, lalu tekan Foto."; this.misi(tugas, 0, 3);
    for (let i = 0; i < 3; i++) {
      this.kata(MALAM.datang[i], 3200); let beres = false, tegur = 0; const ikut = i === 2 ? dua : dua.slice(0, 1), T = [15, 14, 17][i]; let arah = this.depan(), lewat = false, sudah = false; const mulai = () => { arah = this.depan().applyAxisAngle(V(0, 1, 0), 0.5 * (Math.random() < 0.5 ? 1 : -1)); lewat = sudah = false; ikut.forEach((m, n) => { m.pos.copy(this.g.pos).addScaledVector(arah, 58).add(V(arah.z * n * 9, 6 + n * 2, -arah.x * n * 9)); m.pos.y = min(m.pos.y, -3); m.v.set(0, 0, 0); }); }; mulai();
      const henti = this.tiap((dt, t) => {
        tegur -= dt; const m = ikut[0], d = this.jarak(m.pos), siap = !lewat && d < T; if (d < T) sudah = true; if (!lewat && (d < 6.5 || (sudah && d > T + 1))) lewat = true;
        ikut.forEach((x, n) => { const s = V(arah.z, 0, -arah.x).multiplyScalar(n * 7); x.ke(lewat ? this.g.pos.clone().addScaledVector(arah, -70).add(V(0, 14, 0)).add(s) : this.g.pos.clone().addScaledVector(arah, 2).add(V(0, 4.5 + sin(t) * 0.5, 0)).add(s), lewat ? 13 : d < T ? 5.5 : 12.5, dt, 1.8); x.cepat = 1.1; });
        this.bidik = lewat ? null : { p: m.pos, nama: siap ? "Foto sekarang!" : "Manta", isi: jepit(1 - (d - T) / 42, 0, 1), siap }; this.aksi = { teks: "Foto", siap, jalan: () => { if (siap) beres = true; else if (tegur < 0) { tegur = 2.6; bunyi.salah(); this.kata(MALAM.cepat, 2200); } } };
        if (lewat && d > 52) { this.kata(MALAM.lewat, 2800); mulai(); }
      });
      await this.tunggu(() => beres); henti(); this.aksi = this.bidik = null; this.jepret(); this.misi(tugas, i + 1, 3); this.kata(MALAM.dapat[i], 3400); let s = 0; const pergi = this.tiap((dt) => { s += dt; ikut.forEach((x) => x.ke(this.g.pos.clone().addScaledVector(arah, -80).add(V(0, 12, 0)), 13, dt, 1.6)); }); await this.tunggu(() => s > 3.4); pergi();
    }
    await this.catat("manta");
  }

  /** Bagian 5: langit makin terang di setiap lingkaran. Mataharinya sabar, tapi anak tidak perlu tahu. */
  private async fajar() {
    this.taruh(perkemahan(), pasir(LAPANG.kemah[0], LAPANG.kemah[1])); this.gelap = 1.8; await this.kembaliKe(PESTA, "Tempat pesta manta", 90); await this.dialog(MALAM.fajar); this.tegang = true; const n = 15, k = KEMAH(), titik = this.lintasan([this.g.pos.x, this.g.pos.z], [k.x, k.z], n, 12, 9), tugas = "Sampai di perkemahan sebelum fajar!"; this.misi(tugas, 0, n); let maju = 0;
    const henti = this.tiap(() => this.ui.ukuran("Fajar", jepit(0.06 + (maju / n) * 0.88, 0, 1), "keruh")); await this.jalur(titik, "Lingkaran cahaya", { warna: 0xffd23f, r: 4.2, dorong: 9, saat: (i) => { maju = i + 1; this.gelap = 1.8 * (1 - maju / n) ** 1.2; this.misi(tugas, maju, n); if (i === n - 5) this.kata(MALAM.sedikit, 3600); } });
    henti(); this.ui.ukuran(null); this.tegang = false; this.gelap = 0; bunyi.misi(); const p = k.clone(); void this.sorot(p.clone().add(V(22, 9, 22)), p.clone().add(V(0, max(2, 12), 0)), 3.6); await this.jeda(3.7);
    await this.dialog(MALAM.sampai); await album(this.ui, (["mandarin", "kudalaut", "kakatua", "hiuperawat", "manta"] as const).map((id) => ({ id: this.ui.potret[id], nama: cariBiota(id).nama }))); await this.dialog(MALAM.pameran);
  }
}
