// Ekspedisi 5, Pemburu Misteri: geraman di kegelapan, jejak aneh, bicara dengan cahaya, menyelamatkan robot, lalu hutan ubur-ubur.
import * as THREE from "three";
import { cariBiota } from "./biota";
import { BUKTI_MONSTER, MONSTER, TERSANGKA_MONSTER } from "./cerita-ekspedisi-2";
import { Lakon, V, pasir } from "./lakon";
import { batuBiasa } from "./model-ekspedisi";
import { jejakRobot, kabutPasir, rentang, robot, tali } from "./model-ekspedisi-2";
import { bunyi } from "./suara";
import { papanCoret, sambungKabel, tiruBisikan } from "./ui-ekspedisi";

const { sin, cos, max, min, exp, hypot } = Math, jepit = THREE.MathUtils.clamp;
const TELUK: [number, number] = [-252, -44], JEPIT: [number, number] = [-270, -20], PULANG: [number, number] = [-152, 18];
const MATA = "data:image/svg+xml;utf8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><radialGradient id="g"><stop offset="0" stop-color="#fff6c0"/><stop offset=".35" stop-color="#ffd23f"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient></defs><circle cx="145" cy="140" r="58" fill="url(#g)"/><circle cx="255" cy="140" r="58" fill="url(#g)"/></svg>');

export class Monster extends Lakon {
  async bagian(k: number) { await [this.geraman, this.jejak, this.kabut, this.baterai, this.hutan][k].call(this); }

  /** Bagian 1: suara geraman menunjukkan arah, lalu dua mata menyala di balik gelap. */
  private async geraman() {
    this.gelap = 0.9; const p = pasir(...TELUK, 0), r = robot(); this.taruh(r.g, p); r.badan.visible = false; r.warna(0xffd23f, 0); r.g.scale.setScalar(2.2); for (const m of r.mata) { m.material.depthTest = false; m.renderOrder = 9; m.scale.multiplyScalar(0.5); m.position.x *= 1.7; } const kabut = this.taruh(kabutPasir(16, 9, 0x0c141c), p); await this.dialog(MONSTER.buka); this.gelap = 1.95; this.misi("Ikuti suara geraman itu."); this.kata(MONSTER.geram, 4500); let waktu = 0.6, lama = 0; const suara = p.clone().add(V(0, 5, 0));
    const henti = this.tiap((dt) => { waktu -= dt; lama += dt; const d = this.jarak(suara); if (waktu < 0) { waktu = d < 80 ? 4 : 5.4; bunyi.geram(jepit(1.2 - d / 300, 0.35, 1)); this.gema = [{ p: suara, nama: "Geraman" }]; } else if (waktu < 1.8) this.gema = []; if (lama > 60) this.tuju = { p: suara, nama: "Arah geraman", henti: 20 }; });
    await this.tunggu(() => this.jarak(suara) < 34); henti(); this.gema = []; this.tuju = null; this.g.antar = false; this.tegang = true; bunyi.geram(1); this.goyang(0.8);
    const g = this.g.pos.clone(), a = p.clone().sub(g).setY(0).normalize(); r.g.rotation.y = Math.atan2(-a.x, -a.z); let u = 0; const buka = this.tiap((dt, t) => { u = min(1, u + dt / 1.2); r.warna(0xffd23f, u * (sin(t * 0.9) > 0.97 ? 0.1 : 1)); for (const s of kabut.children) s.position.x += sin(t + (s.userData.p as number)) * 0.006; });
    void this.sorot(p.clone().addScaledVector(a, -15).add(V(0, 7.5, 0)), p.clone().add(V(0, 4.6, 0)), 4.6); this.kata(MONSTER.lihat, 4200); await this.jeda(3.2); bunyi.geram(1); this.goyang(1); await this.jeda(1); buka(); r.warna(0xffd23f, 0); this.percik.sembur(p.clone().add(V(0, 2, 0)), 34, { jenis: "kepul", warna: 0x8f8468, besar: [2, 7], laju: 6, lama: 2.4 }); await this.jeda(1); this.tegang = false; await this.dialog(MONSTER.hilang);
  }

  /** Bagian 2: tiga jejak, lalu papan tersangka. */
  private async jejak() {
    this.gelap = 1.1; await this.kembaliKe(pasir(...TELUK, 5), "Teluk gelap", 70); const tempat: [number, number][] = [[-262, -68], [-224, -34], [-284, -36]], benda = tempat.map(([x, z], i) => { const m = this.taruh(jejakRobot(i), pasir(x, z)); m.rotation.y = i * 1.4; if (i === 1) m.scale.setScalar(1.5); return { p: pasir(x, z, 1.4), i }; }); let sisa = [...benda];
    const dekat = () => sisa.reduce<(typeof benda)[0] | null>((a, b) => (!a || this.jarak(b.p) < this.jarak(a.p) ? b : a), null)?.p ?? null, henti = this.pelacak("Pelacak", dekat), bantu = this.bantuan(dekat, "Petunjuk", 40), tugas = "Cari tiga petunjuk dengan pelacakmu."; this.misi(tugas, 0, 3);
    await Promise.all(benda.map(async (b) => { await this.pindai(b.p, "Petunjuk!"); sisa = sisa.filter((x) => x !== b); bantu(); bunyi.temu(); this.percik.sembur(b.p, 12, { jenis: "kilau", warna: 0xffd75e, besar: [0.9, 0.1], naik: 1.5 }); this.misi(tugas, 3 - sisa.length, 3); await this.dialog([MONSTER.jejak[b.i]]); })); henti(); bantu(true);
    await this.dialog(MONSTER.papan); await papanCoret(this.ui, "Siapa Monsternya?", TERSANGKA_MONSTER.map((t) => ({ ...t, nama: t.id === "robot" ? t.nama : cariBiota(t.id).nama, foto: t.id === "robot" ? this.ui.fotoBenda.robot : this.ui.potret[t.id] })), BUKTI_MONSTER, "Tinggal satu. Monsternya sebuah robot!"); await this.dialog(MONSTER.hasil);
  }

  /** Bagian 3: mata yang menyala pindah dua kali sebelum mau diajak bicara. */
  private async kabut() {
    this.gelap = 1.95; const pusat = pasir(...JEPIT, 4), r = robot(); r.g.scale.setScalar(1.5); this.taruh(r.g, pasir(...JEPIT)); r.warna(0xffd23f, 0); const awan = this.taruh(kabutPasir(30, 26), pasir(...JEPIT)); this.tiap((_, t) => { for (const s of awan.children) { const k = s.userData.p as number; s.position.y += cos(t * 0.5 + k) * 0.005; s.position.x += sin(t * 0.4 + k * 2) * 0.008; } });
    await this.kembaliKe(pusat, "Kabut pasir", 80); await this.dialog(MONSTER.kabut); this.misi("Cari dua mata yang menyala di balik kabut."); const tempat: [number, number][] = [[-256, -34], [-284, -30], JEPIT];
    for (const [i, [x, z]] of tempat.entries()) {
      const p = pasir(x, z); r.g.position.copy(p); r.badan.visible = i === 2; let u = 0, bunyi_ = 1, lama = 0; const m = p.clone().add(V(0, 3.4, 0)); const henti = this.tiap((dt, t) => { u = min(1, u + dt); lama += dt; const q = this.g.pos.clone().sub(p); r.g.rotation.y = Math.atan2(q.x, q.z); r.warna(0xffd23f, u * (sin(t * 1.3) > 0.96 ? 0.1 : 1)); if ((bunyi_ -= dt) < 0) { bunyi_ = 3.6; bunyi.geram(0.5); this.gema = [{ p: m, nama: "Suara mesin" }]; } else if (bunyi_ < 1.6) this.gema = []; if (lama > 30) this.tuju = { p: m, nama: "Dua mata", henti: 10 }; });
      await this.tunggu(() => this.jarak(m) < 15); henti(); this.gema = []; this.tuju = null; this.g.antar = false; if (i === 2) break; bunyi.geram(0.8); this.percik.sembur(m, 22, { jenis: "kepul", warna: 0x9a8f74, besar: [1.6, 5], laju: 5 }); r.warna(0xffd23f, 0); this.kata(MONSTER.mundur[i], 4000); await this.jeda(1.4);
    }
    r.warna(0xffd23f, 1); await this.dialog(MONSTER.lampu); await tiruBisikan(this.ui, MATA, true); r.warna(0x5dff9a, 1); bunyi.robot(); awan.visible = false; this.gelap = 0.9; const p = r.g.position; const a = this.g.pos.clone().sub(p).setY(0).normalize(); void this.sorot(p.clone().addScaledVector(a, 9).add(V(a.z * 3, 4.4, -a.x * 3)), p.clone().add(V(0, 2.8, 0)), 3.6); await this.jeda(3.7); await this.dialog(MONSTER.percaya);
  }

  /** Bagian 4: menarik tiga batu saat talinya kencang, lalu menyambung listrik. */
  private async baterai() {
    const p = pasir(...JEPIT), r = robot(); r.g.scale.setScalar(1.5); this.taruh(r.g, p); r.g.rotation.y = 0.8; r.warna(0x5dff9a, 0.8); this.gelap = 0.9; await this.kembaliKe(p.clone().add(V(0, 4, 0)), "Kiko", 40); const batu = [[1.9, 1, 1.4], [-2, 1, 0.6], [0.6, 1, -2.2]].map(([x, y, z], i) => { const m = this.taruh(batuBiasa(), p.clone().add(V(x, y, z))); m.scale.setScalar(1.9); m.rotation.set(i, i * 2, 0); return m; });
    this.misi("Dekati Kiko."); await this.datangi(p.clone().add(V(0, 4, 0)), "Kiko", 13); await this.parkir(p, 11, 4); await this.dialog(MONSTER.tarik); this.tegang = true; const t0 = tali(); this.taruh(t0); const tugas = "Tekan Tarik waktu lingkarannya menyala.";
    for (const [i, m] of batu.entries()) {
      let kuat = 0, tegur = 0, fase = 0, bunyi_ = 0; this.misi(tugas, i, 3); if (i === 1) { bunyi.gempa(); this.goyang(1.2); this.kata(MONSTER.longsor, 3800); }
      const henti = this.tiap((dt) => {
        tegur -= dt; fase += dt * (1.5 + i * 0.35); const v = 0.5 - 0.5 * cos(fase), siap = v > 0.68; r.warna(0x5dff9a, 0.35 + 0.4 * v); rentang(t0, this.g.kapal.localToWorld(V(0, -0.9, 1.6)), m.position); if (this.jarak(p) > 24) this.tuju = { p: p.clone().add(V(0, 4, 0)), nama: "Kiko", henti: 9, tempat: 10 }; else this.tuju = null; this.ui.ukuran("Tarikan tali", v, "panas"); if ((bunyi_ -= dt) < 0) { bunyi_ = 0.9; bunyi.detak(); }
        this.bidik = { p: m.position, nama: siap ? "Tarik!" : "Tunggu...", isi: v, siap }; this.aksi = { teks: "Tarik", siap, jalan: () => { if (siap) { kuat++; fase += 2.2; bunyi.besi(); this.goyang(0.35); this.percik.sembur(m.position, 10, { jenis: "kepul", warna: 0xcbb68a, besar: [0.8, 2.6] }); m.position.y += 0.5; } else if (tegur < 0) { tegur = 2.6; bunyi.salah(); this.kata(MONSTER.licin, 2600); } } };
      });
      await this.tunggu(() => kuat >= 2); henti(); this.aksi = this.bidik = null; const dari = m.position.clone(), ke = dari.clone().add(V((dari.x - p.x) * 3, 1, (dari.z - p.z) * 3)); let u = 0; const lempar = this.tiap((dt) => { u = min(1, u + dt / 0.9); m.position.lerpVectors(dari, ke, u); m.position.y += sin(u * Math.PI) * 2.4; m.rotation.x += dt * 5; }); if (i < 2) this.kata(MONSTER.lepas[i], 2600); this.misi(tugas, i + 1, 3); await this.jeda(1); lempar();
    }
    this.angkat(t0); this.ui.ukuran(null); this.tuju = null; for (let k = 3; k >= 0; k--) { r.warna(0x5dff9a, k % 2 ? 0.6 : 0); await this.jeda(0.35); } await this.dialog(MONSTER.padam); await sambungKabel(this.ui, MONSTER.kabel); this.tegang = false; this.gelap = 0.6; bunyi.robot(); let u = 0; this.tiap((dt, t) => { u = min(1, u + dt); r.warna(0x7ff0dc, u); r.g.position.y = p.y + max(0, sin(t * 6)) * 0.35; r.g.rotation.y = 0.8 + sin(t * 3) * 0.4; }); this.percik.sembur(p.clone().add(V(0, 3, 0)), 24, { jenis: "kilau", warna: 0x7ff0dc, besar: [1.2, 0.1], laju: 6 });
    void this.sorot(p.clone().add(V(8, 5, 8)), p.clone().add(V(0, 2.6, 0)), 3); await this.jeda(3.1); await this.dialog(MONSTER.hidup);
  }

  /** Bagian 5: Kiko berjalan di depan, ubur-ubur naik turun membentuk celah yang terus berpindah. */
  private async hutan() {
    const r = robot(); r.g.scale.setScalar(1.3); this.taruh(r.g, pasir(...JEPIT, 0)); r.warna(0x7ff0dc, 1); await this.kembaliKe(pasir(...JEPIT, 5), "Kiko", 60); await this.dialog(MONSTER.hutan); this.gelap = 1.8; this.tegang = true; const n = 44, jalan = this.lintasan(JEPIT, PULANG, n, 8, 0), kiko = jalan[0].clone(); let ke = 0, kebal = 0, bicara = false; const tugas = "Ikuti Kiko dan hindari ubur-ubur."; this.misi(tugas, 0, 10);
    const ubur = Array.from({ length: 21 }, (_, i) => { const b = 5 + Math.floor(i / 3) * 5, p = jalan[min(n - 2, b)], q = jalan[min(n - 1, b + 1)], a = Math.atan2(q.x - p.x, q.z - p.z), s = ((i % 3) - 1) * 7.5; return { a: this.peran("uburbulan", 3.2, V(p.x + cos(a) * s, p.y + 7, p.z - sin(a) * s)), x: p.x + cos(a) * s, z: p.z - sin(a) * s, y: p.y + 7.5, f: i * 2.1 }; }); this.diperankan = "uburbulan"; const mata = kiko.clone(); this.tuju = { p: mata, nama: "Kiko", henti: 1, tempat: 5 };
    const henti = this.tiap((dt, t) => {
      kebal -= dt; const d = hypot(kiko.x - this.g.pos.x, kiko.z - this.g.pos.z), target = jalan[min(n - 1, ke + 1)], m = target.clone().sub(kiko); if (d < 17 && ke < n - 1) { const l = m.length(), v = min(l, dt * 8); if (l > 0.01) kiko.addScaledVector(m.normalize(), v); if (l < 1) { ke++; if (ke % 3 === 0) this.misi(tugas, min(10, Math.floor((ke / (n - 1)) * 10)), 10); } r.g.rotation.y += Math.atan2(sin(Math.atan2(m.x, m.z) - r.g.rotation.y), cos(Math.atan2(m.x, m.z) - r.g.rotation.y)) * (1 - exp(-5 * dt)); } else if (d > 22 && !bicara && ke > 3) { bicara = true; this.kata(MONSTER.pintar, 4000); }
      r.g.position.set(kiko.x, pasir(kiko.x, kiko.z).y + Math.abs(sin(t * 7)) * 0.16, kiko.z); mata.set(kiko.x, r.g.position.y + 7, kiko.z);
      for (const o of ubur) { o.a.cepat = 1.1; o.a.pos.set(o.x + sin(t * 0.3 + o.f) * 1.5, o.y + sin(t * 0.55 + o.f) * 6, o.z + cos(t * 0.3 + o.f) * 1.5); if (kebal < 0 && this.jarak(o.a.pos) < 3.4) { kebal = 3; bunyi.sengat(); this.goyang(0.6); this.kata(MONSTER.sengat, 2800); this.g.vel.copy(this.g.pos.clone().sub(o.a.pos).normalize().multiplyScalar(12)); this.percik.sembur(this.g.pos, 12, { jenis: "kilau", warna: 0xd8b0ff, besar: [0.9, 0.1], laju: 6 }); } }
    });
    await this.tunggu(() => ke >= n - 1 && this.jarak(mata) < 16); henti(); this.tegang = false; this.gelap = 0; this.tuju = null; this.g.antar = false; this.misi(tugas, 10, 10); bunyi.misi(); bunyi.robot(); await this.catat("uburbulan"); await this.dialog(MONSTER.akhir);
  }
}
