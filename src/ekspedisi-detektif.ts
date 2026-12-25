// Ekspedisi 1, Detektif Laut: petunjuk tanpa panah, tiga saksi, papan tersangka, kejar-kejaran, lalu bertukar barang.
import * as THREE from "three";
import { bahan } from "./bentuk";
import { cariBiota, type IdBiota } from "./biota";
import { BANTUAN, BUKTI_DETEKTIF, DETEKTIF, TERSANGKA, type IdSaksi } from "./cerita-ekspedisi";
import { LAPANG } from "./dunia";
import { Aktor, Lakon, V, pasir } from "./lakon";
import { batuBiasa, botol, gelang, mataMenyamar, modelCangkang, modelKamera, perkemahan, petunjuk, sarang } from "./model-ekspedisi";
import { bunyi } from "./suara";
import { papanCoret } from "./ui-ekspedisi";

const { sin, cos, PI, max, min } = Math;
const di = (k: keyof typeof LAPANG, naik = 0) => pasir(LAPANG[k][0], LAPANG[k][1], naik);
const SARANG: [number, number] = [-103, -33], SEMBUNYI = ["batu1", "batu2", "batu3"] as const;

export class Detektif extends Lakon {
  async bagian(k: number) { await [this.kejadian, this.saksi, this.papan, this.kejar, this.tukar][k].call(this); }

  /** Bagian 1: perkemahan tanpa kamera, lalu tiga petunjuk yang hanya bisa dicari dengan pelacak. */
  private async kejadian() {
    this.taruh(perkemahan(), di("kemah")); const benda = (["cangkang", "tinta", "bekas"] as const).map((n, i) => ({ o: this.taruh(petunjuk(i), di(n)), p: di(n, 1.4), i }));
    this.tiap((_, t) => { for (const s of benda[1].o.children) { const k = s.userData.p as number; s.position.x += sin(t * 0.7 + k) * 0.004; s.position.y += cos(t * 0.6 + k * 2) * 0.003; } });
    await this.dialog(DETEKTIF.buka.slice(0, 1)); this.misi("Datangi perkemahan Nenek."); await this.datangi(di("kemah", 4), "Perkemahan Nenek", 19); await this.dialog(DETEKTIF.buka.slice(1));
    let sisa = [...benda]; const dekat = () => sisa.reduce<(typeof benda)[0] | null>((a, b) => (!a || this.jarak(b.p) < this.jarak(a.p) ? b : a), null)?.p ?? null, henti = this.pelacak("Pelacak", dekat), bantu = this.bantuan(dekat, "Petunjuk", 45);
    this.misi("Cari petunjuk dengan alat pelacakmu.", 0, 3);
    await Promise.all(benda.map(async (b) => { await this.pindai(b.p, "Petunjuk!"); sisa = sisa.filter((x) => x !== b); bantu(); bunyi.temu(); this.percik.sembur(b.p, 14, { jenis: "kilau", warna: 0xffd75e, besar: [0.9, 0.1], naik: 1.5 }); this.misi("Cari petunjuk dengan alat pelacakmu.", 3 - sisa.length, 3); await this.dialog([DETEKTIF.petunjuk[b.i]]); }));
    henti(); bantu(true);
  }

  /** Bagian 2: saksi dikenali dari cirinya. Salah hewan tetap dapat halaman jurnal seperti biasa. */
  private async saksi() {
    await this.dialog(DETEKTIF.saksiMulai);
    for (const [i, id] of (["moorish", "kakatua", "mantis"] as IdSaksi[]).entries()) {
      const p = this.g.keBiota(id).p.clone(), a = i * 2.3 + 0.7; p.x += cos(a) * 7; p.z += sin(a) * 7; p.y += 2; this.cari = id; this.misi(DETEKTIF.ciri[id], i, 3); this.kata(DETEKTIF.ciri[id], 7000);
      let lama = 0; this.tuju = { p, nama: "Terakhir terlihat di sini", henti: 6, tempat: 14 };
      const henti = this.tiap((dt) => { if (this.tuju && !this.tuju.id && this.jarak(p) < 15) { this.tuju = null; this.g.antar = false; } if (!this.tuju && (lama += dt) > 40) { this.kata(BANTUAN); this.tuju = this.g.keBiota(id, "Saksi"); } });
      for (;;) { const j = await this.biotaBerikut(); if (j === id) break; this.kata(`Itu ${cariBiota(j).nama}, bukan saksi kita. ${DETEKTIF.ciri[id]}`, 7500, DETEKTIF.ciri[id]); }
      henti(); this.tuju = null; this.cari = null; this.g.antar = false; this.misi(DETEKTIF.ciri[id], i + 1, 3); await this.dialog([DETEKTIF.kesaksian[id]], cariBiota(id).nama, this.ui.potret[id]);
    }
  }

  private async papan() {
    await this.dialog(DETEKTIF.papan); await papanCoret(this.ui, "Papan Tersangka", TERSANGKA.map((t) => ({ ...t, nama: cariBiota(t.id).nama, foto: this.ui.potret[t.id] })), BUKTI_DETEKTIF, "Tinggal satu. Pelakunya gurita!"); await this.dialog(DETEKTIF.hasil);
  }

  private pasangGurita(p: THREE.Vector3) {
    this.diperankan = "gurita"; const a = this.peran("gurita" as IdBiota, 1.7, p, 0.6); a.tegak = true; const kamera = new THREE.Mesh(modelKamera(), bahan({ kilap: 0.8, kasar: 0.1 })); this.taruh(kamera);
    const lepas = this.tiap((dt, t) => { const h = a.t.rotation.y; kamera.visible = a.t.visible; kamera.position.set(a.pos.x + sin(h) * 1.9, a.pos.y + 0.5 + sin(t * 3) * 0.12, a.pos.z + cos(h) * 1.9); kamera.rotation.set(0.15, h + sin(t * 2) * 0.3, 0.1); void dt; }); return { a, kamera, lepas };
  }

  /** Bagian 4: tiga kali kabur, tiga kali menyamar. Lajunya menyesuaikan jarak, jadi selalu hampir tertangkap. */
  private async kejar() {
    const rumah = pasir(...SARANG, 2.2); this.taruh(sarang(), pasir(...SARANG)).rotation.y = 0.9; const { a } = this.pasangGurita(pasir(SARANG[0] + 2, SARANG[1] + 2, 1.8));
    this.misi("Datangi sarang gurita di bagian barat terumbu."); await this.datangi(rumah, "Sarang gurita", 25);
    void this.sorot(a.pos.clone().add(V(9, 3.4, 9)), a.pos.clone(), 3.2); bunyi.temu(); await this.jeda(3.3); await this.dialog(DETEKTIF.kepergok);
    this.tegang = true; this.kata(DETEKTIF.kabur); let tinta = 4;
    const semprot = () => { bunyi.tinta(); this.percik.sembur(a.pos, 20, { jenis: "kepul", warna: 0x120c1e, besar: [1.6, 5.4], laju: 3.5, lama: 2.6, pekat: 0.85 }); }, lari = async (tuju: THREE.Vector3, nama: string) => {
      this.misi("Kejar gurita itu! Ikuti panahnya.", undefined, undefined); semprot(); this.tuju = { p: a.pos, nama, henti: 7 }; a.cepat = 2.6; let sampai = false; const tengah = a.pos.clone().lerp(tuju, 0.5).add(V(tuju.z - a.pos.z, 0, a.pos.x - tuju.x).multiplyScalar(0.22)); tengah.y = pasir(tengah.x, tengah.z, 7).y; let lewat = false;
      const henti = this.tiap((dt) => {
        const d = this.jarak(a.pos), v = d > 60 ? 3 : d > 34 ? 9 : d > 20 ? 15 : 22, l = a.ke(lewat ? tuju : tengah, v, dt, 3); if (!lewat && l < 9) lewat = true; else if (lewat && l < 3) sampai = true;
        if ((tinta -= dt) < 0 && d < 17 && this.laju() > 6) { tinta = 9; semprot(); if (a.pos.clone().sub(this.g.pos).dot(this.depan()) > 0) { this.ui.tinta(); this.kata(DETEKTIF.tinta, 2200); } }
      });
      await this.tunggu(() => sampai); henti(); this.tuju = null; this.g.antar = false; a.cepat = 1;
    };
    for (const [i, n] of SEMBUNYI.entries()) { await lari(di(n, 1.6), "Gurita"); await this.menyamar(a, di(n), semprot); this.kata(DETEKTIF.ketahuan[i], 5000); }
    await lari(rumah, "Gurita"); await this.tunggu(() => this.jarak(a.pos) < 24); this.tegang = false; bunyi.temu();
  }

  /** Empat batu, satu di antaranya punya mata yang berkedip. */
  private async menyamar(a: Aktor, p: THREE.Vector3, asap: () => void) {
    asap(); a.muncul = false; const benar = Math.floor(Math.random() * 4); let ketemu = false, waktu = 0; this.misi("Cari batu yang matanya terbuka!"); this.kata(DETEKTIF.menyamar, 6500);
    const batu = [0, 1, 2, 3].map((i) => { const q = (i / 4) * 2 * PI + 0.5, r = 5.4, m = batuBiasa(); this.taruh(m, pasir(p.x + cos(q) * r, p.z + sin(q) * r, 0.8)); m.rotation.y = q * 3; m.scale.setScalar(i === benar ? 1.75 : 1.5 + sin(i * 5) * 0.3); return m; }), mata = this.taruh(mataMenyamar()); mata.scale.setScalar(1.5);
    const henti = this.tiap((dt, t) => {
      const b = batu[benar], k = t % 3.4, buka = k < 2.3 ? min(1, k * 5) * min(1, max(0.04, (2.3 - k) * 5)) : 0.04; waktu += dt; const u = this.g.kam.position.clone().sub(b.position).setY(0).normalize(); mata.position.copy(b.position).addScaledVector(u, 1.55); mata.position.y += 1.15; mata.rotation.y = Math.atan2(u.x, u.z); mata.scale.y = 1.5 * max(buka, 0.04);
      b.scale.y = b.scale.x * (1 + sin(t * 2.2) * 0.05); if (waktu > 22) this.tuju = { p: b.position, nama: "Batu ini bergerak", henti: 7 };
    });
    const buka = batu.map(async (m, i) => { await this.pindai(m.position.clone().setY(m.position.y + 0.8), "Batu?", 15); if (ketemu) return; if (i === benar) { ketemu = true; return; } bunyi.salah(); this.kata(DETEKTIF.batuAsli, 3800); waktu += 7; }); void buka;
    await this.tunggu(() => ketemu); henti(); this.spot.length = 0; this.tuju = null; a.pos.copy(batu[benar].position); a.pos.y += 1.5; a.v.set(0, 5, 0); a.muncul = true; bunyi.temu(); this.percik.sembur(a.pos, 12, { jenis: "kepul", warna: 0xd8c49a, besar: [1, 3], laju: 4 }); for (const m of batu) this.angkat(m); this.angkat(mata);
  }

  /** Bagian 5: bukan ditangkap, tapi diajak bertukar. */
  private async tukar() {
    const pusat = pasir(...SARANG, 2.2); this.taruh(sarang(), pasir(...SARANG)).rotation.y = 0.9; const { a, kamera, lepas } = this.pasangGurita(pasir(SARANG[0], SARANG[1], 2)); a.t.rotation.y = 0.9;
    await this.kembaliKe(pusat, "Sarang gurita", 26); const lihat = this.tiap((dt) => a.hadap(this.g.pos.clone().sub(a.pos), dt, 2)); await this.dialog(DETEKTIF.terkepung);
    const c = new THREE.Mesh(modelCangkang(), bahan({ kilap: 0.8, kasar: 0.15 })), pc = di("tukar", 1.3); c.scale.setScalar(1.5); this.taruh(c, pc); const lingkar = this.taruh(gelang(0xffd75e, 1.9), di("tukar", 0.35));
    this.misi("Ambil cangkang besar untuk ditukar."); this.tuju = { p: pc, nama: "Cangkang besar", henti: 7 }; await this.pindai(pc, "Cangkang besar"); this.tuju = null; this.g.antar = false; this.angkat(lingkar); const turunkan = this.bawa(c); this.kata(DETEKTIF.cangkang);
    this.misi("Berikan cangkang itu kepada gurita."); this.tuju = { p: a.pos, nama: "Gurita", henti: 7 }; await this.pindai(a.pos, "Ajak bertukar", 14); this.tuju = null; this.g.antar = false; turunkan(); lepas();
    // Cangkang terbang ke gurita, kamera terbang ke kapal.
    const dariC = c.position.clone(), dariK = kamera.position.clone(); let u = 0; const terbang = this.tiap((dt) => { u = min(1, u + dt / 2.2); const s = u * u * (3 - 2 * u), h = V(a.pos.x + sin(a.t.rotation.y) * 1.9, a.pos.y + 0.4, a.pos.z + cos(a.t.rotation.y) * 1.9); c.position.lerpVectors(dariC, h, s); c.position.y += sin(s * PI) * 1.6; kamera.position.lerpVectors(dariK, this.g.kapal.localToWorld(V(0, -1.2, 2.2)), s); kamera.position.y -= sin(s * PI) * 1.2; kamera.rotation.y += dt * 2; });
    const samping = a.pos.clone().add(this.g.pos).multiplyScalar(0.5), arah = this.g.pos.clone().sub(a.pos).setY(0).normalize(); void this.sorot(samping.clone().add(V(-arah.z * 12, 3, arah.x * 12)), samping, 3); await this.jeda(2.9); terbang(); bunyi.temu(); this.percik.sembur(a.pos, 16, { jenis: "kilau", warna: 0xffd75e, besar: [1, 0.1], naik: 2 }); this.bawa(kamera); await this.jeda(0.4);
    await this.dialog(DETEKTIF.tukar.slice(0, 2)); await this.catat("gurita");
    const b = this.taruh(botol(), pasir(SARANG[0] + 2.6, SARANG[1] + 3, 1.2)); b.rotation.z = 0.5; b.scale.setScalar(1.25); const kilau = this.taruh(gelang(0xfff0b0, 1.5), b.position.clone().setY(b.position.y - 0.7)); void kilau; await this.dialog(DETEKTIF.tukar.slice(2)); this.misi("Ambil botol kaca itu."); this.tuju = { p: b.position, nama: "Botol kaca", henti: 7 }; await this.pindai(b.position, "Botol kaca", 15); lihat(); bunyi.temu();
  }
}
