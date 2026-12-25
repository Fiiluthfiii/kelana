// Ekspedisi 2, Tim Penolong: melepas penyu dari jaring hantu, membawanya bernapas, lalu mengantar anak paus melewati kawanan orca.
import * as THREE from "three";
import { bahan } from "./bentuk";
import { PENOLONG } from "./cerita-ekspedisi";
import { LAPANG } from "./dunia";
import { Lakon, V, pasir, type Aktor } from "./lakon";
import { gelang, jaringHantu, modelSimpul } from "./model-ekspedisi";
import { bunyi } from "./suara";
import { tiruBisikan } from "./ui-ekspedisi";

const { sin, cos, PI, max, min, hypot } = Math, jepit = THREE.MathUtils.clamp;
const PENYU = () => pasir(LAPANG.penyu[0], LAPANG.penyu[1], 8), BAYI = V(62, -38, 52), INDUK = V(236, -36, 40);

export class Penolong extends Lakon {
  async bagian(k: number) { await [this.jaring, this.naik, this.bisikan, this.kepungan, this.pulang][k].call(this); }

  /** Bagian 1: empat simpul. Mengebut di dekat penyu membuat napasnya cepat habis, tapi ia selalu bisa diselamatkan. */
  private async jaring() {
    const p = PENYU(), a = this.peran("penyu", 1.15, p, 0.8); this.diperankan = "penyu"; const j = jaringHantu(p.y - pasir(p.x, p.z).y); this.taruh(j.g, p); this.gelap = 0.32;
    const simpul = [[3.3, 0.7, 1.2], [-3.2, 0.5, 1.5], [2.4, 0.4, -2.8], [-2.5, 0.9, -2.6]].map(([x, y, z]) => { const m = new THREE.Mesh(modelSimpul(), bahan({ kilap: 0.8 })); j.g.add(m); m.position.set(x, y, z); m.scale.setScalar(0.8); const c = gelang(0xffb04a, 0.75); c.position.copy(m.position); j.g.add(c); return { m, c, p: V(0, 0, 0) }; });
    let napas = 1, panik = 0, tegur = 0, peringatan = false, dekat = false, alarm = 0; const lepas = new Set<number>();
    this.tiap((dt, t) => {
      const kuat = 0.25 + panik * 1.1; panik = max(0, panik - dt * 0.45); a.cepat = 0.5 + panik * 3.4; const g = V(sin(t * 5.1) * kuat * 0.35, sin(t * 3.7) * kuat * 0.3, cos(t * 4.3) * kuat * 0.35); a.pos.copy(p).add(g); a.t.rotation.z = sin(t * 4.2) * kuat * 0.2; a.t.rotation.y = 0.8 + sin(t * 2.6) * kuat * 0.14; j.g.position.copy(a.pos); j.g.rotation.y = sin(t * 2.6) * kuat * 0.05;
      for (const s of simpul) { s.m.getWorldPosition(s.p); s.m.rotation.y += dt; s.c.scale.setScalar(1 + sin(t * 4) * 0.12); }
      if (!dekat) { if ((alarm -= dt) < 0) { alarm = 2.4; bunyi.alarm(); } return; } if (lepas.size === 4) return;
      tegur -= dt; const kencang = this.jarak(p) < 20 && this.laju() > 11; if (kencang) { panik = min(1, panik + dt * 2.2); if (tegur < 0) { tegur = 8; this.kata(PENOLONG.panik, 3200); } }
      napas = max(0.12, napas - dt * (0.008 + panik * 0.045)); this.ui.ukuran("Napas penyu", napas, "napas"); if (napas < 0.3 && !peringatan) { peringatan = true; this.kata(PENOLONG.tipis, 3500); } if (napas < 0.3 && Math.floor(t * 1.2) !== Math.floor((t - dt) * 1.2)) bunyi.detak();
    });
    await this.dialog(PENOLONG.buka); this.misi("Ikuti sinyal darurat!"); await this.datangi(p, "Sinyal darurat", 30); await this.sorot(p.clone().add(V(9, 3, 8)), p.clone(), 3); await this.dialog(PENOLONG.tiba);
    dekat = true; this.tegang = true; const tugas = "Potong 4 simpul jaring. Bergerak pelan-pelan!"; this.misi(tugas, 0, 4); this.tuju = { p, nama: "Penyu", henti: 9 };
    await Promise.all(simpul.map(async (s, i) => {
      await this.pindai(s.p, "Potong simpul", 15); lepas.add(i); bunyi.potong(); this.percik.sembur(s.p, 12, { jenis: "kilau", warna: 0xffb04a, besar: [0.8, 0.1], laju: 5 }); s.m.visible = s.c.visible = false; panik = max(panik, 0.35); napas = min(1, napas + 0.08); this.misi(tugas, lepas.size, 4); j.apung.scale.setScalar(1 + lepas.size * 0.05); if (lepas.size < 4) this.kata(PENOLONG.simpul[lepas.size - 1], 3500);
    }));
    // Jaringnya merosot dan jatuh ke pasir.
    this.tuju = null; this.g.antar = false; this.ui.ukuran(null); bunyi.temu(); let u = 0; this.tiap((dt) => { u = min(1, u + dt / 2); j.bungkus.position.y = -u * u * 5; j.bungkus.scale.set(1 + u * 0.4, 1 - u * 0.75, 1 + u * 0.4); j.apung.position.y = -u * u * 5.5; }); await this.jeda(2.2);
  }

  /** Bagian 2: penyu lemas di tengah jalan, dan harus didorong dari bawah. */
  private async naik() {
    const p = PENYU(), a = this.peran("penyu", 1.15, p, 0.8); this.diperankan = "penyu"; this.gelap = 0.25; await this.kembaliKe(p, "Penyu", 34); this.tegang = true; this.kata(PENOLONG.bebas, 6000); this.misi("Antar penyu ke permukaan!");
    const puncak = -1.3, awal = p.y; let napas = 0.62, detak = 0, tegur = 3, lemah = false, diam = 0, sampai = false; const bawah = p.clone(), lingkar = this.taruh(gelang(0x7ff0dc, 2.6)); lingkar.visible = false; this.tuju = { p: a.pos, nama: "Penyu", henti: 8 };
    const henti = this.tiap((dt, t) => {
      const d = this.jarak(a.pos), g = this.g.pos, datar = hypot(g.x - a.pos.x, g.z - a.pos.z); tegur -= dt; napas = max(0.1, napas - dt * 0.011); this.ui.ukuran("Napas penyu", napas, "napas"); if ((detak -= dt) < 0) { detak = 0.65 + napas * 1.3; bunyi.detak(); }
      bawah.set(a.pos.x, a.pos.y - 3.6, a.pos.z); lingkar.position.copy(bawah);
      if (!lemah) { const v = d < 18 ? 3.1 : 0.5; a.v.set(sin(t * 0.5) * 0.8, v, cos(t * 0.5) * 0.8); a.cepat = 1.5; if (d > 24 && tegur < 0) { tegur = 9; this.kata(PENOLONG.menunggu, 3800); } if (a.pos.y > awal * 0.55) { lemah = true; lingkar.visible = true; a.cepat = 0.25; this.tuju = { p: bawah, nama: "Masuk ke bawahnya", henti: 1.5 }; this.kata(PENOLONG.dorong, 6000); this.misi("Masuk ke bawah penyu, lalu dorong dia naik!"); bunyi.salah(); } }
      else { const menopang = datar < 5.5 && g.y < a.pos.y - 0.8 && g.y > a.pos.y - 8; diam = menopang ? 0 : diam + dt; const naik = menopang ? jepit(this.g.vel.y, 2.6, 6.5) : diam > 25 ? 1.2 : 0; a.v.lerp(V(0, naik, 0), 1 - Math.exp(-3 * dt)); a.cepat = menopang ? 1 : 0.25; if (menopang) this.g.antar = false; lingkar.visible = !menopang; }
      a.pos.addScaledVector(a.v, dt); a.t.rotation.z += ((lemah ? sin(t) * 0.25 : 0) - a.t.rotation.z) * dt * 2; a.t.rotation.x += ((lemah ? -0.1 : -0.75) - a.t.rotation.x) * dt * 2; a.t.rotation.y += dt * 0.12; if (a.pos.y >= puncak) { a.pos.y = puncak; sampai = true; }
    });
    await this.tunggu(() => sampai); henti(); lingkar.visible = false; this.tuju = null; this.g.antar = false; this.tegang = false; this.gelap = 0; this.ui.ukuran(null); bunyi.napas(); this.percik.sembur(a.pos.clone().setY(-0.9), 16, { jenis: "kilau", warna: 0xe8ffff, besar: [0.7, 0.2], laju: 3 });
    a.cepat = 1; const arah = V(sin(a.t.rotation.y), 0, cos(a.t.rotation.y)), renang = this.tiap((dt) => { a.pos.addScaledVector(arah, dt * 1.6); a.t.rotation.x *= 1 - dt * 2; }); const s = a.pos.clone(); void this.sorot(s.clone().add(V(arah.z * 9 + arah.x * 5, -3.2, -arah.x * 9 + arah.z * 5)), s.clone().addScaledVector(arah, 3), 3.6); await this.jeda(3.7);
    await this.dialog(PENOLONG.napas.slice(0, 2)); await this.catat("penyu"); renang(); this.tiap((dt) => a.ke(V(-240, -9, 60), 6, dt)); await this.dialog(PENOLONG.napas.slice(2));
  }

  private bayi(p: THREE.Vector3) { this.diperankan = "bungkuk"; return this.peran("bungkuk", 0.44, p, -1.2); }
  /** Bagian 3: arah bisikan hanya terlihat sebentar setiap kali terdengar. */
  private async bisikan() {
    const a = this.bayi(BAYI); this.gelap = 0.38; this.tiap((dt, t) => { if (!dekat) a.ke(V(BAYI.x + sin(t * 0.35) * 5, BAYI.y + sin(t * 0.5) * 1.5, BAYI.z + cos(t * 0.35) * 5), 2.4, dt, 1.2); else a.hadap(this.g.pos.clone().sub(a.pos), dt, 1.5); a.cepat = 0.6; }); let dekat = false, waktu = 1.5, lama = 0;
    await this.dialog(PENOLONG.bisikan); this.misi("Ikuti bisikan dari laut lepas."); const nada = [2, 0];
    const henti = this.tiap((dt) => { waktu -= dt; lama += dt; const d = this.jarak(a.pos); if (waktu < 0) { const l = jepit(1.15 - d / 330, 0.35, 1); nada.forEach((n, i) => bunyi.bisik(n, i * 0.55, l)); waktu = d < 90 ? 4.6 : 6; this.gema = [{ p: a.pos, nama: "Bisikan" }]; } else if (waktu < (d < 90 ? 1.4 : 2.6)) this.gema = []; if (lama > 75) this.tuju = { p: a.pos, nama: "Arah bisikan", henti: 14 }; });
    await this.tunggu(() => this.jarak(a.pos) < 25); henti(); dekat = true; this.gema = []; this.tuju = null; this.g.antar = false; bunyi.temu(); const k = this.g.pos.clone().sub(a.pos).setY(0).normalize(); await this.sorot(a.pos.clone().add(V(k.x * 9 - k.z * 6, 1.5, k.z * 9 + k.x * 6)), a.pos.clone(), 3); await this.dialog(PENOLONG.bayi); await tiruBisikan(this.ui, this.ui.potret.bungkuk);
    const h = this.tiap((dt) => a.ke(this.g.pos.clone().add(this.depan().multiplyScalar(9)).add(V(0, 1, 0)), 7, dt)); await this.jeda(2.2); bunyi.bisik(0, 0, 0.5); h(); await this.dialog(PENOLONG.percaya);
  }

  /** Bagian 4: empat serangan. Menekan terlalu cepat atau terlambat hanya membuat orca berputar dan datang lagi. */
  private async kepungan() {
    const mulai = V(72, -36, 50); await this.kembaliKe(mulai, "Anak paus", 60); const a = this.bayi(this.g.pos.clone().add(this.depan().multiplyScalar(8)).add(V(0, 2, 0))), sirip = [0, 1, 2].map((i) => this.peran("orca", 1.15, V(300, -30, 40 + i * 20))); this.gelap = 0.5;
    let serang = false, muncul = false, tegur = 0; const awal = this.g.pos.x, jarakTotal = max(60, INDUK.x - awal);
    this.tiap((dt, t) => {
      const g = this.g.pos, sisi = this.depan(), tempat = serang ? g.clone().add(V(-sisi.z * 5.5 + sisi.x * 2, -3.4, sisi.x * 5.5 + sisi.z * 2)) : g.clone().add(V(sisi.z * 6.5 - sisi.x * 2, 1.5, -sisi.x * 6.5 - sisi.z * 2)), d = a.ke(tempat, this.jarak(a.pos) > 30 ? 21 : 15, dt, 2); a.cepat = 0.7 + min(1.6, a.v.length() * 0.09); tegur -= dt; if (d > 34 && tegur < 0) { tegur = 9; this.kata(PENOLONG.tertinggal, 3000); }
      if (muncul) for (const o of sirip) { o.ke(o.pos.clone().add(V(sisi.z * 8 - sisi.x * 3, 0, -sisi.x * 8 - sisi.z * 3)), 5, dt, 1.4); o.cepat = 1; }
      else if (!serang) for (const [i, o] of sirip.entries()) { const q = t * 0.16 + (i * 2 * PI) / 3; o.ke(V(g.x + cos(q) * 62, max(-52, g.y - 6 + sin(q * 2) * 7), g.z + sin(q) * 62), 17, dt, 1.2); o.cepat = 1.1; }
    });
    this.misi("Antar anak paus ke induknya.", 0, 4); this.tuju = { p: INDUK, nama: "Suara induknya", henti: 20 }; await this.jeda(4);
    for (let i = 0; i < 4; i++) {
      await this.tunggu(() => this.g.pos.x - awal > jarakTotal * (0.12 + i * 0.22) || this.jarak(INDUK) < 40); this.tuju = null; this.g.antar = false; if (!i) { bunyi.orca(); muncul = true; const m = this.depan(), g = this.g.pos; sirip.forEach((o, n) => { o.pos.copy(g).addScaledVector(m, 40 + n * 5).add(V(-m.z * (10 - n * 11), 4 + n * 2, m.x * (10 - n * 11))); o.v.set(m.z, 0, -m.x).multiplyScalar(5); o.t.rotation.y = Math.atan2(m.z, -m.x); }); void this.sorot(g.clone().addScaledVector(m, 12).add(V(0, 5.5, 0)), g.clone().addScaledVector(m, 44).add(V(0, 5, 0)), 3.6); await this.jeda(3.7); await this.dialog(PENOLONG.orca); muncul = false; this.tegang = true; }
      serang = true; this.misi("Tunggu orca dekat, lalu tekan Gelembung!", i, 4); this.kata(PENOLONG.datang[i], 3500); bunyi.orca(); await this.serangan(a, i === 3 ? sirip.slice(0, 2) : [sirip[i]], sirip, [11, 12.5, 16, 13][i]); serang = false; this.misi("Antar anak paus ke induknya.", i + 1, 4); if (i < 3) this.kata(PENOLONG.usir[i], 3500); this.tuju = { p: INDUK, nama: "Suara induknya", henti: 20 };
    }
    this.aksi = null; this.bidik = null; this.tegang = false; await this.catat("orca"); await this.jeda(0.5);
  }
  private async serangan(a: Aktor, datang: Aktor[], semua: Aktor[], laju: number) {
    let beres = false, keadaan: "datang" | "pergi" = "datang", mundur = 0, tegur = 0, T = 19; const siap = () => keadaan === "datang" && datang[0].pos.distanceTo(a.pos) < T, arah = datang.map(() => V(0, 0, 0)); let dari = this.depan();
    const tempatkan = () => datang.forEach((o, i) => { const s = i ? -1 : 1, q = dari.clone().applyAxisAngle(V(0, 1, 0), s * (0.35 + Math.random() * 0.3)); o.pos.copy(this.g.pos).addScaledVector(q, 62).setY(min(-9, this.g.pos.y + 5)); o.v.set(0, 0, 0); }); tempatkan();
    this.aksi = { teks: "Gelembung", siap: false, jalan: () => {
      if (keadaan !== "datang") return; if (!siap()) { if (tegur < 0) { tegur = 2.5; bunyi.salah(); this.kata(PENOLONG.belum, 2000); } return; }
      keadaan = "pergi"; mundur = 2.6; beres = true; bunyi.gelembung(); const p = this.g.pos.clone().lerp(datang[0].pos, 0.45); for (let i = 0; i < 5; i++) this.percik.sembur(p.clone().add(V((i - 2) * 1.6 * this.depan().z, -3, (2 - i) * 1.6 * this.depan().x)), 18, { jenis: i % 2 ? "kilau" : "kepul", warna: 0xd8fbff, besar: [0.7, 2.6], naik: 7, laju: 2.6, lama: 1.9, pekat: 0.6, sebar: 1.4 }); datang.forEach((o, i) => arah[i].copy(o.pos).sub(this.g.pos).setY(4).normalize());
    } };
    const henti = this.tiap((dt, t) => {
      tegur -= dt; const d = datang[0].pos.distanceTo(a.pos); this.aksi!.siap = siap(); this.bidik = keadaan === "datang" ? { p: datang[0].pos, nama: siap() ? "Sekarang!" : "Orca", isi: jepit(1 - (d - T) / 44, 0, 1), siap: siap() } : null; if (keadaan === "datang" && Math.floor(t * (d < 34 ? 2.4 : 1.4)) !== Math.floor((t - dt) * (d < 34 ? 2.4 : 1.4))) bunyi.detak();
      for (const [i, o] of datang.entries()) { o.cepat = 2; if (keadaan === "datang") o.ke(a.pos.clone().add(V(0, i * 2.5, 0)), d < T ? laju * 0.42 : laju, dt, 2.4); else o.ke(o.pos.clone().addScaledVector(arah[i], 30), 24, dt, 3.4); } for (const o of semua) if (!datang.includes(o)) o.ke(V(this.g.pos.x + cos(t * 0.2) * 58, this.g.pos.y - 10, this.g.pos.z + sin(t * 0.2) * 58), 16, dt, 1.2);
      if (keadaan === "datang" && d < 6.5) { keadaan = "pergi"; mundur = 3.2; T = min(30, T + 4); laju = max(8, laju * 0.85); /* makin sering lolos, makin longgar */ bunyi.orca(); this.kata(PENOLONG.lolos, 4200); datang.forEach((o, i) => arah[i].copy(o.v).setY(3).normalize()); }
      if (keadaan === "pergi" && (mundur -= dt) < 0 && !beres) { keadaan = "datang"; dari = this.depan(); tempatkan(); }
    });
    await this.tunggu(() => beres && mundur < 1); henti(); this.aksi = null; this.bidik = null;
  }

  /** Bagian 5: induknya datang menerjang. */
  private async pulang() {
    await this.kembaliKe(INDUK, "Suara induk paus", 70); const g = this.g.pos.clone(), a = this.bayi(g.clone().add(V(-6, 2, 4))), orca = [0, 1, 2].map((i) => this.peran("orca", 1.15, V(g.x + cos(i * 2.1) * 30, g.y + 2, g.z + sin(i * 2.1) * 30))), induk = this.peran("bungkuk", 1.3, V(min(330, g.x + 95), g.y - 6, g.z + 6), -PI / 2); this.gelap = 0.5; this.tegang = true;
    let kabur = false, bersama = false; this.tiap((dt, t) => {
      for (const [i, o] of orca.entries()) { const q = t * 0.4 + i * 2.1; if (kabur) o.ke(V(g.x - 160, g.y - 30, g.z + (i - 1) * 90), 25, dt, 2.6); else o.ke(V(g.x + cos(q) * 25, g.y + 2 + sin(q * 2) * 4, g.z + sin(q) * 25), 13, dt, 2); o.cepat = kabur ? 2.4 : 1.4; }
      if (!kabur) a.ke(this.g.pos.clone().add(this.depan().multiplyScalar(-5)).add(V(0, 1, 0)), 14, dt); else { const h = induk.t.rotation.y; a.ke(induk.pos.clone().add(V(cos(h) * 7, 2.5, -sin(h) * 7)), 12, dt, 1.8); }
      if (bersama) { const q = t * 0.11; induk.ke(V(g.x + 4 + cos(q) * 30, g.y + 5, g.z + sin(q) * 30), 5.5, dt, 1); induk.cepat = 0.8; }
    });
    this.misi("Lindungi anak paus sampai induknya datang!"); this.kata(PENOLONG.datang[3], 2500); bunyi.orca(); await this.jeda(3.5); bunyi.bisik(0); bunyi.bisik(0, 0.9); this.kata(PENOLONG.induk, 4500);
    const lewat = this.tiap((dt) => { induk.cepat = 2; induk.ke(V(g.x + (kabur ? 3 : 10), g.y + 3, g.z + 2), 24, dt, 1.6); if (!kabur && induk.pos.x < g.x + 34) { kabur = true; bunyi.gelembung(); this.percik.sembur(induk.pos, 30, { jenis: "kilau", warna: 0xd8fbff, besar: [0.8, 2.2], laju: 9, lama: 1.6 }); } });
    void this.sorot(V(g.x + 14, g.y + 9, g.z + 34), V(g.x + 14, g.y + 1, g.z), 6.5); await this.jeda(5); this.tegang = false; this.gelap = 0; lewat(); bersama = true; bunyi.temu(); await this.jeda(1.7);
    await this.dialog(PENOLONG.bersama.slice(0, 2)); await this.catat("bungkuk"); this.misi("Berenanglah sebentar bersama mereka."); await this.jeda(4); await this.dialog(PENOLONG.bersama.slice(2));
  }
}
