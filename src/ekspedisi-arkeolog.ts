// Ekspedisi 3, Arkeolog Cilik: mencari bangkai yang baru terbuka, menyapu pasir dengan sabar, menebak namanya, lalu melindunginya dari pemburu harta.
import * as THREE from "three";
import { cariBangkai } from "./bangkai";
import { ARKEOLOG, BUKTI_ARKEOLOG, KAPAL_CALON, type IdTemuan } from "./cerita-ekspedisi";
import { bahan } from "./bentuk";
import { LAPANG, tinggi } from "./dunia";
import { Lakon, V, pasir } from "./lakon";
import { letak } from "./letak-bangkai";
import { bendaUtuh, capit, gelang, kapalPemburu, modelGundukan, pelampungTanda, sorotan } from "./model-ekspedisi";
import { bunyi } from "./suara";
import { kartuTemuan, papanCoret, susunMangkuk } from "./ui-ekspedisi";

const { sin, cos, max, min, hypot } = Math, jepit = THREE.MathUtils.clamp;
const L = letak("jepara"), SITUS = V(L.x, tinggi(L.x, L.z) + 5, L.z), ISI: IdTemuan[] = ["koin", "tumpukan", "guci", "mangkuk", "botol"];

export class Arkeolog extends Lakon {
  async bagian(k: number) { if (k < 4) this.rahasia = "jepara"; await [this.sinyal, this.sapu, this.susun, this.nama, this.pemburu][k].call(this); }

  /** Bagian 1: membandingkan dengan Belitung, lalu mencari dengan pelacak logam di air yang keruh. */
  private async sinyal() {
    await this.dialog(ARKEOLOG.buka); const s = this.g.bangkai.find((b) => b.karam === "belitung")!; this.gelap = 0.3; this.misi("Berangkat ke Jalur Rempah. Ikuti panahnya!"); this.tuju = { p: s.p, nama: "Kapal Karam Belitung", karam: "belitung", henti: 13 };
    const kapan = this.tiap(() => { if (this.jarak(s.p) < 75) { kapan(); this.kata(ARKEOLOG.banding, 7000); this.misi("Pindai Kapal Karam Belitung."); } }); while ((await this.bangkaiBerikut()) !== "belitung"); kapan(); this.tuju = null; this.g.antar = false;
    await this.dialog([ARKEOLOG.lacak]); this.gelap = 0.55; this.misi("Cari bangkai baru dengan pelacak logam."); const henti = this.pelacak("Logam", () => SITUS, 130), bantu = this.bantuan(() => SITUS, "Sinyal logam", 55, 12); this.tuju = { p: V(L.x + 42, SITUS.y + 3, L.z + 34), nama: "Sinyal terakhir", henti: 6, tempat: 20 };
    const sampai = this.tiap(() => { if (this.tuju?.tempat && this.jarak(this.tuju.p) < 24) { this.tuju = null; this.g.antar = false; } });
    await this.tunggu(() => this.jarak(SITUS) < 25); sampai(); henti(); bantu(true); this.g.antar = false; bunyi.temu(); void this.sorot(SITUS.clone().add(V(cos(2.2) * 24, 9, sin(2.2) * 24)), SITUS, 4); await this.jeda(3.9);
  }

  /** Bagian 2: menyemprot berirama. Terlalu cepat membuat air keruh, dan harus menunggu jernih. */
  private async sapu() {
    this.gelap = 0.35; await this.kembaliKe(SITUS, "Bangkai tanpa nama", 45); await this.dialog(ARKEOLOG.tiba); const tugas = "Semprot gundukan pasir pelan-pelan.", geo = modelGundukan(); let keruh = 0, tegur = 0, ambil = false, jumlah = 0;
    const gundukan = ([1, 2, 3, 4, 5] as const).map((n) => { const [x, z] = LAPANG[`pasir${n}`], p = pasir(x, z), m = this.taruh(new THREE.Mesh(geo, bahan({ kasar: 0.3, kilap: 0.1 })), p); m.scale.set(3.3, 3, 3.3); m.rotation.y = n * 2; const g = this.taruh(gelang(0xffd75e, 2.9), pasir(x, z, 0.5)); return { p, m, g, titik: pasir(x, z, 1.4), sisa: 5 }; }), sisa = new Set(gundukan);
    const dekat = () => [...sisa].sort((a, b) => this.jarak(a.p) - this.jarak(b.p))[0]; this.misi(tugas, 0, 5); let selesai: ((x: (typeof gundukan)[0]) => void) | null = null;
    this.tiap((dt, t) => {
      tegur -= dt; keruh = max(0, keruh - dt * 0.3); this.gelap = 0.35 + keruh * 0.35; this.ui.ukuran("Air keruh", keruh, "keruh"); for (const x of gundukan) { const h = 0.35 + 0.65 * (x.sisa / 5); x.m.scale.y += (3 * h * (x.sisa ? 1 : 0.02) - x.m.scale.y) * min(1, dt * 6); x.g.scale.setScalar(1 + sin(t * 3) * 0.05); }
      const x = ambil ? undefined : dekat(); if (!x) { this.aksi = this.bidik = null; this.tuju = null; return; } const d = this.jarak(x.titik), siap = d < 12; this.tuju = siap ? null : { p: x.titik, nama: "Gundukan pasir", henti: 7 }; if (!siap) { this.aksi = this.bidik = null; return; }
      this.bidik = { p: x.titik, nama: keruh > 0.62 ? "Tunggu jernih" : "Semprot pelan-pelan", isi: 1 - x.sisa / 5, siap: keruh <= 0.62 };
      this.aksi = { teks: "Semprot", siap: keruh <= 0.62, jalan: () => {
        if (ambil) return; if (keruh > 0.62) { keruh = min(1, keruh + 0.025); /* ditekan terus pun tetap bisa selesai, hanya lebih lama */ if (tegur < 0) bunyi.salah(); if (tegur < 0) { tegur = 4; this.kata(ARKEOLOG.keruh, 3000); } return; }
        keruh = min(1, keruh + 0.36); x.sisa--; bunyi.semprot(); this.percik.sembur(x.titik, 14, { jenis: "kepul", warna: 0xe2c48e, besar: [0.8, 3.4], laju: 3.4, naik: 1.2, lama: 1.8, pekat: 0.55 }); if (!x.sisa) selesai?.(x);
      } };
    });
    for (; jumlah < 5; ) {
      const x = await new Promise<(typeof gundukan)[0]>((ok) => (selesai = ok)); ambil = true; const id = ISI[jumlah++]; sisa.delete(x); x.g.visible = false; const b = this.taruh(bendaUtuh(id), x.p.clone()); b.scale.setScalar(1.3); let u = 0; bunyi.temu(); this.percik.sembur(x.titik, 14, { jenis: "kilau", warna: 0xffd75e, besar: [1, 0.1], naik: 2.4 });
      const naik = this.tiap((dt) => { u = min(1, u + dt / 1.3); b.position.y = x.p.y + 0.2 + u * (2 - u) * 2.5; b.rotation.y += dt * 1.6; }); await this.jeda(1.5); this.misi(tugas, jumlah, 5); await kartuTemuan(this.ui, id, ARKEOLOG.temuan[id].nama, ARKEOLOG.temuan[id].teks, `Temuan ${jumlah} dari 5`); naik(); this.angkat(b); ambil = false;
    }
  }

  private async susun() { this.gelap = 0.3; await susunMangkuk(this.ui, ARKEOLOG.rakit); await this.dialog(ARKEOLOG.rakitBeres); }

  private async nama() {
    this.gelap = 0.3; await papanCoret(this.ui, "Kapal Apa Ini?", KAPAL_CALON.map((k) => ({ ...k, nama: cariBangkai(k.id).nama, foto: `bangkai/${k.id}.webp` })), BUKTI_ARKEOLOG, "Tinggal satu nama!"); await this.dialog(ARKEOLOG.hasil); await this.g.catatBangkai("jepara");
  }

  /** Bagian 5: memasang empat pelampung sambil menghindari lampu sorot. Capitnya tidak pernah benar-benar sampai. */
  private async pemburu() {
    this.gelap = 0.3; await this.kembaliKe(SITUS, "Situs Jepara", 55); this.gelap = 0.75; const kapal = this.taruh(kapalPemburu(), V(L.x + 70, -0.3, L.z + 30)); kapal.scale.setScalar(1.35); const pusat = V(L.x, -0.3, L.z); let ke = pusat.clone(), sisaMesin = 0, lajuKapal = 13;
    const { g: cakar, jari } = capit(); this.taruh(cakar); cakar.scale.setScalar(1.25); const rantai = this.taruh(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 8).translate(0, -0.5, 0), bahan({ kilap: 0.8 }))); { const g = rantai.geometry, n = g.attributes.position.count; g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(n * 3).fill(0.35), 3)); }
    const lampu = [0, 1].map(() => this.taruh(sorotan(30, 5.4))); let turun = 0, jalan = false, padam = 0, kena = 0, tegur = 0, cepat = 0, macet = 0, ingat = false; const nyala = [0, 0];
    this.tiap((dt, t) => {
      const m = ke.clone().sub(kapal.position).setY(0), j = m.length(); if (j > 0.5) { kapal.position.addScaledVector(m.normalize(), min(lajuKapal, j) * dt); const a = Math.atan2(m.x, m.z); kapal.rotation.y += Math.atan2(sin(a - kapal.rotation.y), cos(a - kapal.rotation.y)) * dt * 1.5; } kapal.rotation.z = sin(t * 0.9) * 0.05; kapal.position.y = -0.3 + sin(t * 1.1) * 0.12; if ((sisaMesin -= dt) < 0 && !padam) { sisaMesin = 1.6; if (this.jarak(kapal.position) < 90) bunyi.mesin(); }
      const dasar = SITUS.y + 3.4, y0 = -3.4; if (jalan) { tegur -= dt; cepat = max(0, cepat - dt); macet = max(0, macet - dt); turun = jepit(turun + dt * (macet > 0 ? -0.07 : cepat > 0 ? 0.034 : 0.0125), 0, 1); if (turun > 0.72 && !ingat) { ingat = true; this.kata(ARKEOLOG.capit, 3000); bunyi.alarm(); } if (turun >= 1) { macet = 7; ingat = false; bunyi.besi(); this.kata(ARKEOLOG.macet, 4200); } this.ui.ukuran("Capit besi", turun, "keruh"); }
      else if (padam) turun = max(0, turun - dt * 0.5);
      cakar.position.set(kapal.position.x + sin(t * 0.7) * 0.8, y0 + (dasar - y0) * turun, kapal.position.z + cos(t * 0.6) * 0.8); cakar.rotation.y = t * 0.2; for (const q of jari) q.rotation.z = 0.35 + sin(t * 1.6) * 0.16; rantai.position.set(cakar.position.x, 0, cakar.position.z); rantai.scale.y = max(0.1, -cakar.position.y); cakar.visible = rantai.visible = jalan || turun > 0.01;
      for (const [i, l] of lampu.entries()) { nyala[i] += ((jalan ? 0.38 : 0) - nyala[i]) * dt * 2; const u = (l.material as THREE.ShaderMaterial).uniforms; u.uK.value = nyala[i]; l.visible = nyala[i] > 0.01; const q = t * (i ? -0.42 : 0.36) + i * 2.6, r = 11 + sin(t * 0.31 + i * 2) * 7, x = L.x + cos(q) * r, z = L.z + sin(q) * r; l.position.copy(kapal.position).setY(-0.6); const a = V(x, SITUS.y - 4, z).sub(l.position); l.scale.y = a.length() / 30; l.quaternion.setFromUnitVectors(V(0, -1, 0), a.clone().normalize());
        const s = jepit((this.g.pos.y - l.position.y) / a.y, 0, 1), sx = l.position.x + a.x * s, sz = l.position.z + a.z * s; if (jalan && hypot(this.g.pos.x - sx, this.g.pos.z - sz) < 0.6 + 4.6 * s) { kena += dt; cepat = 1.4; if (kena > 0.25 && tegur < 0) { tegur = 6; bunyi.alarm(); this.kata(ARKEOLOG.sorot, 2800); } } else kena = max(0, kena - dt * 0.3); }
    });
    await this.jeda(1); this.kata(ARKEOLOG.mesin, 4500); this.misi("Sst, ada yang datang..."); await this.jeda(3); void this.sorot(V(L.x - 16, -14, L.z - 20), V(L.x + 2, -1, L.z + 2), 4); await this.jeda(3.9); await this.dialog(ARKEOLOG.pemburu);
    jalan = true; this.tegang = true; const tugas = "Pasang 4 pelampung tanda. Hindari lampu sorot!"; this.misi(tugas, 0, 4); const tempat = [0.75, 2.35, 3.75, 5.45].map((a) => { const p = pasir(L.x + cos(a) * 17, L.z + sin(a) * 17, 3), g = this.taruh(gelang(0xff8a4c, 2.2), p); return { p, g }; }), sisa = new Set(tempat);
    this.tiap((dt, t) => { const x = [...sisa].sort((a, b) => this.jarak(a.p) - this.jarak(b.p))[0]; this.tuju = x ? { p: x.p, nama: "Pasang di sini", henti: 6 } : null; for (const s of sisa) s.g.scale.setScalar(1 + sin(t * 5) * 0.1); void dt; });
    await Promise.all(tempat.map(async (x) => { await this.pindai(x.p, "Pasang pelampung", 12); sisa.delete(x); this.angkat(x.g); const b = this.taruh(pelampungTanda(), x.p.clone().setY(tinggi(x.p.x, x.p.z) + 6.2)); let u = 0; const naik = this.tiap((dt, t) => { u = min(1, u + dt / 0.7); b.scale.setScalar(0.2 + 0.8 * (1 - (1 - u) ** 3)); b.rotation.z = sin(t * 1.3 + x.p.x) * 0.07; }); void naik; bunyi.besi(); bunyi.temu(); macet = max(macet, 1.2); const n = 4 - sisa.size; this.misi(tugas, n, 4); if (n < 4) this.kata(ARKEOLOG.pelampung[n - 1], 3000); }));
    // Patroli datang, pemburu kabur.
    jalan = false; padam = 1; this.ui.ukuran(null); this.tuju = null; this.g.antar = false; bunyi.sirene(); this.kata(ARKEOLOG.patroli, 5000); const patroli = this.taruh(kapalPemburu(true), V(L.x - 62, -0.3, L.z - 22)); patroli.scale.setScalar(1.2); patroli.rotation.y = 1.3; ke = V(L.x + 190, -0.3, L.z + 90); lajuKapal = 26;
    this.tiap((dt, t) => { const m = pusat.clone().add(V(-9, 0, -4)).sub(patroli.position).setY(0), j = m.length(); if (j > 0.5) patroli.position.addScaledVector(m.normalize(), min(17, j) * dt); patroli.position.y = -0.3 + sin(t) * 0.12; for (const [i, l] of patroli.children.filter((c) => c.name === "lampu").entries()) l.visible = Math.floor(t * 4) % 2 === i; });
    void this.sorot(V(L.x - 20, -15, L.z + 24), V(L.x - 4, -1, L.z - 2), 5.5); await this.jeda(2.6); this.tegang = false; this.gelap = 0; bunyi.sirene(); await this.jeda(2.8); bunyi.temu(); await this.dialog(ARKEOLOG.aman);
  }
}
