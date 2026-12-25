// Ekspedisi 7, Harta Nenek: tiga tanda, pintu rahasia, dikejar pemburu harta, malam karang bertelur, lalu isi petinya.
import * as THREE from "three";
import { HARTA } from "./cerita-ekspedisi-2";
import { Lakon, V, pasir } from "./lakon";
import { gelang, jaring } from "./model-ekspedisi";
import { batuTanam, batuTanda, kapalPengejar, karang, peti, pintuRahasia } from "./model-ekspedisi-2";
import { bunyi } from "./suara";
import { kunciSimbol } from "./ui-ekspedisi";

const { sin, cos, max, min, PI, random } = Math, jepit = THREE.MathUtils.clamp;
const TANDA: [number, number][] = [[-396, -178], [-434, -84], [-398, -52]], PINTU: [number, number] = [-368, -72], TAMAN: [number, number] = [-346, -80], HADAP = -PI / 2;

export class Harta extends Lakon {
  async bagian(k: number) { await [this.tanda, this.pintu, this.kejar, this.taman, this.harta][k].call(this); }

  /** Bagian 1: petunjuk berupa ciri tempat. Kompas Nenek makin cepat berbunyi kalau makin dekat. */
  private async tanda() {
    await this.dialog(HARTA.buka); await this.kembaliKe(pasir(-412, -146, 14), "Wilayah di peta", 60); for (const [i, [x, z]] of TANDA.entries()) {
      const b = this.taruh(batuTanda(i), pasir(x, z, -0.2)), p = pasir(x, z, 2.4); this.tiap(() => { b.rotation.y = Math.atan2(this.g.pos.x - x, this.g.pos.z - z); }); this.misi(HARTA.tanda[i], i, 3); this.kata(HARTA.tanda[i], 7500); const henti = this.pelacak("Kompas Nenek", () => p, 120), bantu = this.bantuan(() => p, "Tanda rahasia", 30, 8);
      await this.pindai(p, "Tanda rahasia!", 15); henti(); bantu(true); this.g.antar = false; bunyi.kode(i); bunyi.temu(); this.percik.sembur(p, 18, { jenis: "kilau", warna: 0xffd75e, besar: [1, 0.1], laju: 5 }); this.misi(HARTA.tanda[i], i + 1, 3); await this.dialog([HARTA.simbol[i]]);
    }
  }
  private pasangPintu(buka = 0) { const p = pintuRahasia(); this.taruh(p.g, pasir(...PINTU, -0.4)); p.g.rotation.y = HADAP; const atur = (u: number) => p.daun.forEach((d, i) => { d.position.x = (i ? 1 : -1) * (1.72 + u * 3.3); }); atur(buka); return { ...p, atur }; }

  /** Bagian 2: gambar di pintu harus ditekan sesuai urutan. */
  private async pintu() {
    const p = this.pasangPintu(), depan = pasir(PINTU[0] - 11, PINTU[1], 5); this.misi("Ikuti ujung petanya."); await this.datangi(depan, "Ujung peta", 14); this.g.vel.multiplyScalar(0.2); await this.dialog(HARTA.pintu); await kunciSimbol(this.ui, HARTA.kunci); void this.sorot(pasir(PINTU[0] - 17, PINTU[1] + 5, 6), pasir(...PINTU, 4), 4.2); bunyi.gempa(); this.goyang(0.9); let u = 0; const buka = this.tiap((dt) => { u = min(1, u + dt / 3); p.atur(u); if (random() < 0.5) this.percik.sembur(pasir(PINTU[0] - 1, PINTU[1] + (random() - 0.5) * 7, 0.4), 1, { jenis: "kepul", warna: 0xcbb68a, besar: [1, 3.4], naik: 1.4 }); });
    await this.jeda(4.3); buka(); p.atur(1); await this.dialog(HARTA.terbuka);
  }

  /** Bagian 3: lari lewat lingkaran cahaya sambil memantulkan tiga jaring. Terjaring hanya melambat sebentar. */
  private async kejar() {
    this.pasangPintu(1); this.gelap = 0.45; const mulai = pasir(PINTU[0] - 11, PINTU[1], 6); await this.kembaliKe(mulai, "Pintu rahasia", 50); const lawan = this.taruh(kapalPengejar(), this.g.pos.clone().addScaledVector(this.depan(), -42)); lawan.scale.setScalar(1.25); this.tegang = true; await this.dialog(HARTA.kejar); const titik = [...this.lintasan([this.g.pos.x, this.g.pos.z], [-318, -34], 8, 6, 9), ...this.lintasan([-318, -34], [-282, -112], 8, 9, 9)], n = titik.length, tugas = "Lari lewat lingkaran, pantulkan jaringnya!"; this.misi(tugas, 0, 3);
    let tangkis = 0, lewat = 0, tunda = 3.5, lambat = 0, tegur = 0, bicara = false; const v = V(0, 0, 0); let tembak: { o: THREE.Mesh; u: number; balik: boolean; v: THREE.Vector3 } | null = null; const buatJaring = () => { const m = jaring((a, b) => { const x = (a - 0.5) * 7, y = (b - 0.5) * 7; return [x, y, -(x * x + y * y) * 0.06]; }, 12, 12, 9, 9); this.taruh(m, lawan.position); return m; };
    const lepas = () => { if (tembak) { this.angkat(tembak.o); tembak = null; } this.aksi = this.bidik = null; };
    const henti = this.tiap((dt, t) => {
      tegur -= dt; const s = this.g.pos, arah = s.clone().sub(lawan.position), d = arah.length() || 1; arah.divideScalar(d); v.lerp(arah.clone().multiplyScalar(jepit((d - 17) * 1.4, -5, 27)), 1 - Math.exp(-2 * dt)); lawan.position.addScaledVector(v, dt); lawan.position.y = max(lawan.position.y + sin(t * 2) * dt, pasir(lawan.position.x, lawan.position.z).y + 2.5); lawan.rotation.y = Math.atan2(arah.x, arah.z); if (random() < 0.4) this.percik.sembur(lawan.position, 1, { jenis: "gelembung", warna: 0xbfe6f0, besar: [0.3, 0.9], naik: 1.6 });
      if (lambat > 0) { lambat -= dt; this.g.vel.multiplyScalar(Math.exp(-3 * dt)); }
      if (!tembak) { if (tangkis < 3 && (tunda -= dt) < 0 && d < 34) { tembak = { o: buatJaring(), u: 0, balik: false, v: V(0, 0, 0) }; bunyi.alarm(); if (!bicara) { bicara = true; this.kata(HARTA.jaring, 2600); } } return; }
      const o = tembak.o; o.rotation.z += dt * 2; o.quaternion.setFromAxisAngle(V(0, 1, 0), lawan.rotation.y); if (tembak.balik) { const m = lawan.position.clone().sub(o.position), l = m.length(); o.position.addScaledVector(m.normalize(), min(l, dt * 30)); if (l < 2.5) { bunyi.besi(); this.goyang(0.5); this.percik.sembur(lawan.position, 14, { jenis: "gelembung", warna: 0xffffff, besar: [0.5, 1.4], laju: 6, naik: 2 }); lepas(); } return; }
      tembak.u += dt; const m = s.clone().sub(o.position), l = m.length(); o.position.addScaledVector(m.normalize(), min(l, dt * (l > 9 ? this.laju() * 0.75 + 6.5 : this.laju() * 0.9 + 3))); o.scale.setScalar(0.4 + min(0.8, tembak.u * 0.5)); const siap = l < 8.5;
      this.bidik = { p: o.position, nama: siap ? "Gelembung!" : "Jaring!", isi: jepit(1 - (l - 8.5) / 14, 0, 1), siap }; this.aksi = { teks: "Gelembung", siap, jalan: () => { if (!tembak || tembak.balik) return; if (!siap) { if (tegur < 0) { tegur = 2.4; bunyi.salah(); this.kata(HARTA.belum, 1800); } return; } tembak.balik = true; this.aksi = this.bidik = null; bunyi.turbo(); this.percik.sembur(s, 34, { jenis: "gelembung", warna: 0xe8fbff, besar: [0.4, 1.5], laju: 11, lama: 1.2 }); this.kata(HARTA.tangkis[tangkis], 2600); tangkis++; tunda = 4.5; this.misi(tugas, tangkis, 3); } };
      if (l < 2.4) { lepas(); lambat = 2.2; tunda = 5; bunyi.salah(); this.goyang(0.8); this.percik.sembur(s, 16, { jenis: "gelembung", warna: 0xffffff, besar: [0.4, 1.2] }); this.kata(HARTA.terjaring, 3400); }
    });
    await this.jalur(titik, "Lingkaran cahaya", { warna: 0x7ff0dc, r: 4.2, dorong: 7, saat: (i) => { lewat = i + 1; } }); if (tangkis < 3) this.misi("Pantulkan jaringnya dengan Gelembung!", tangkis, 3); await this.tunggu(() => tangkis >= 3 && !tembak && lewat >= n); henti(); this.aksi = this.bidik = null; this.tegang = false;
    const bungkus = this.taruh(jaring((a, b) => { const q = a * PI * 2, h = (b - 0.5) * 2, r = Math.sqrt(max(0.02, 1 - h * h)) * 2.6; return [cos(q) * r, h * 2.2, sin(q) * r * 1.5]; }, 30, 16, 14, 7), lawan.position), p = lawan.position.clone(), a = this.g.pos.clone().sub(p).setY(0).normalize(); this.tiap((dt, t) => { lawan.rotation.z = sin(t * 3) * 0.3; lawan.position.y = p.y + sin(t * 2) * 0.4; bungkus.position.copy(lawan.position); bungkus.rotation.y += dt * 0.4; }); void this.sorot(p.clone().addScaledVector(a, 13).add(V(0, 3.5, 0)), p, 3.4); bunyi.misi(); await this.jeda(3.5); await this.dialog(HARTA.tertangkap);
  }

  /** Taman di balik pintu: karang berwarna, tiga batu kosong, dan peti di tengah. mekar 0..1 = pendarnya. */
  private isiTaman(tumbuh: boolean) {
    this.pasangPintu(1); const g = this.taruh(new THREE.Group()), pusat = pasir(...TAMAN), pohon: THREE.Mesh[] = [], bentuk = Array.from({ length: 6 }, (_, i) => karang(i)); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 7.5 + (i % 5) * 2.4, x = TAMAN[0] + cos(a) * r, z = TAMAN[1] + sin(a) * r, m = bentuk[i % 6].clone(); if (x < TAMAN[0] - 5 && Math.abs(z - TAMAN[1]) < 7) continue; m.position.copy(pasir(x, z, -0.1)); m.rotation.y = i; m.scale.setScalar(1.1 + (i % 4) * 0.35); g.add(m); pohon.push(m); }
    const batu = [0, 1, 2].map((i) => { const a = 0.6 + i * 2.1, p = pasir(TAMAN[0] + cos(a) * 5.8, TAMAN[1] + sin(a) * 5.8); this.taruh(batuTanam(), p); const anak = [0, 1, 2, 3, 4].map((k) => { const m = this.taruh(karang(k + i), p.clone().add(V(cos(k * 1.3) * (k ? 1.4 : 0), 0.95, sin(k * 1.3) * (k ? 1.3 : 0)))); m.scale.setScalar(tumbuh ? 0.55 : 0.001); return m; }); return { p, anak }; });
    const p = peti(); this.taruh(p.g, pusat); p.g.rotation.y = HADAP; return { pusat, pohon, batu, peti: p };
  }

  /** Bagian 4: menampung telur karang yang melayang naik, lalu menebarnya di batu kosong. */
  private async taman() {
    this.gelap = 1.9; const T = this.isiTaman(false), pusat = T.pusat.clone().add(V(0, 7, 0)); await this.kembaliKe(pusat, "Taman Rahasia", 60); this.misi("Masuk ke Taman Rahasia."); await this.datangi(pusat, "Taman Rahasia", 13); await this.dialog(HARTA.taman);
    const telur = Array.from({ length: 60 }, (_, i) => { const m = this.taruh(new THREE.Mesh(BUTIR, new THREE.MeshBasicMaterial({ color: i % 3 ? 0xff9ecb : 0xffd27a, fog: false }))); return { m, v: 0.6 + random() * 0.7, f: random() * 6 }; }); const lahir = (e: (typeof telur)[0], y = 0) => { const k = T.pohon[Math.floor(random() * T.pohon.length)].position; e.m.position.set(k.x + (random() - 0.5) * 2, k.y + 2 + y, k.z + (random() - 0.5) * 2); }; telur.forEach((e) => lahir(e, random() * 13)); let dapat = 0, boleh = true; const tugas = "Tangkap telur karang yang bercahaya.", BANYAK = 10;
    this.tiap((dt, t) => { for (const e of telur) { e.m.position.y += e.v * dt; e.m.position.x += sin(t * 0.6 + e.f) * dt * 0.5; const d = this.jarak(e.m.position); if (boleh && d < 7) e.m.position.lerp(this.g.pos, min(1, dt * (d < 3.6 ? 9 : 2.2))); if (e.m.position.y > pusat.y + 14) lahir(e); if (boleh && d < 2) { lahir(e); dapat++; bunyi.ambil(); this.percik.sembur(this.g.pos.clone().addScaledVector(this.depan(), 2), 2, { jenis: "kilau", warna: 0xff9ecb, besar: [0.7, 0.1] }); if (dapat <= BANYAK) this.misi(tugas, dapat, BANYAK); } } });
    for (const [i, b] of T.batu.entries()) {
      dapat = 0; boleh = true; this.misi(tugas, 0, BANYAK); const cari = this.tiap(() => { const s = telur.reduce((x, y) => (this.jarak(y.m.position) < this.jarak(x.m.position) ? y : x)); this.tuju = { p: s.m.position, nama: "Telur karang", henti: 0.5, tempat: 1 }; }); await this.tunggu(() => dapat >= BANYAK); cari(); boleh = false; this.tuju = null; this.g.antar = false; if (i === 0) this.kata(HARTA.penuh, 3600); const p = b.p.clone().add(V(0, 4.5, 0)), tanda = this.taruh(gelang(0xffd23f, 3), b.p.clone().add(V(0, 1.6, 0))); this.misi("Bawa ke batu yang kosong, lalu tebarkan.", i, 3); await this.datangi(p, "Batu kosong", 7.5);
      let tebar = false; this.aksi = { teks: "Tebar", siap: true, jalan: () => { tebar = true; } }; this.bidik = { p: b.p.clone().add(V(0, 1.6, 0)), nama: "Tebar di sini", isi: 1, siap: true }; await this.tunggu(() => tebar); this.aksi = this.bidik = null; this.angkat(tanda); bunyi.temu(); this.percik.sembur(p, 34, { jenis: "kilau", warna: 0xff9ecb, besar: [0.8, 0.1], laju: 2.4, naik: -2.2, lama: 2, sebar: 1.8 }); let u = 0; const tumbuh = this.tiap((dt) => { u = min(1, u + dt / 2.2); b.anak.forEach((m, k) => m.scale.setScalar(max(0.001, 0.55 * jepit(u * 1.8 - k * 0.18, 0, 1)))); if (u >= 1) tumbuh(); }); if (i < 2) this.kata(HARTA.tumbuh[i], 3600); await this.jeda(2);
    }
    await this.dialog(HARTA.beres);
  }

  /** Bagian 5: isi peti, bibit terakhir, dan taman yang menyala. */
  private async harta() {
    this.gelap = 1.7; const T = this.isiTaman(true), p = T.pusat, atas = p.clone().add(V(0, 4.5, 0)); await this.kembaliKe(atas, "Taman Rahasia", 40); await this.dialog(HARTA.peti); this.misi("Buka peti di tengah taman."); await this.datangi(atas, "Peti tua", 8); let buka = false; this.aksi = { teks: "Buka", siap: true, jalan: () => { buka = true; } }; this.bidik = { p: p.clone().add(V(0, 1, 0)), nama: "Buka petinya", isi: 1, siap: true }; await this.tunggu(() => buka); this.aksi = this.bidik = null;
    bunyi.besi(); const bibit = this.taruh(karang(1), p.clone().add(V(0, 0.6, 0))); bibit.scale.setScalar(0.4); void this.sorot(p.clone().add(V(-5, 5.2, 0.4)), p.clone().add(V(0, 1.2, 0)), 4); let u = 0; const engsel = this.tiap((dt) => { u = min(1, u + dt / 1.8); T.peti.tutup.rotation.x = -1.9 * (1 - (1 - u) ** 3); bibit.position.y = p.y + 0.6 + u * 1; if (random() < 0.4) this.percik.sembur(p.clone().add(V(0, 1.2, 0)), 1, { jenis: "kilau", warna: 0xffe27a, besar: [1, 0.1], naik: 2.4 }); }); await this.jeda(4.1); engsel(); bunyi.temu(); await this.dialog(HARTA.isi);
    const bawa = this.bawa(bibit), t = pasir(TAMAN[0] - 5.5, TAMAN[1], 0), tanda = this.taruh(gelang(0xffd23f, 2.4), t.clone().add(V(0, 0.5, 0))); this.misi(HARTA.tanam); this.kata(HARTA.tanam, 4200); let tanam = false; await this.datangi(t.clone().add(V(0, 4, 0)), "Tempat menanam", 6); this.aksi = { teks: "Tanam", siap: true, jalan: () => { tanam = true; } }; this.bidik = { p: t.clone().add(V(0, 1, 0)), nama: "Tanam di sini", isi: 1, siap: true }; await this.tunggu(() => tanam); this.aksi = this.bidik = null; bawa(); this.angkat(tanda); bibit.position.copy(t); bibit.rotation.set(0, 0, 0); bunyi.hadiah(); this.gelap = 1.55;
    const ikan = (["badut", "kupu", "mandarin", "penyu", "badut", "kupu"] as const).map((id, i) => this.peran(id, id === "penyu" ? 1 : 1.6, p.clone().add(V(cos(i) * 24, 9, sin(i) * 24)))); let w = 0; this.tiap((dt, s) => { w += dt; bibit.scale.setScalar(0.4 + 1.6 * jepit(w / 3, 0, 1)); T.pohon.forEach((m, i) => { const d = m.position.distanceTo(t), k = jepit(w * 9 - d, 0, 1); if (k > 0 && random() < 0.02) this.percik.sembur(m.position.clone().add(V(0, 3, 0)), 1, { jenis: "kilau", warna: [0xff9ecb, 0xffd27a, 0x7ff0dc][i % 3], besar: [1.6, 0.2], naik: 1.6, lama: 2.4 }); }); ikan.forEach((a, i) => a.ke(p.clone().add(V(cos(s * 0.35 + i * 1.05) * 11, 5 + sin(s * 0.5 + i) * 1.6, sin(s * 0.35 + i * 1.05) * 11)), 8, dt)); });
    for (let i = 0; i < 3; i++) this.percik.sembur(t.clone().add(V(0, 2 + i, 0)), 24, { jenis: "kilau", warna: [0xffd75e, 0xff9ecb, 0x7ff0dc][i], besar: [1.6, 0.1], laju: 9, lama: 2.4 }); void this.sorot(p.clone().add(V(-17, 9, 13)), p.clone().add(V(0, 2.5, 0)), 5); await this.jeda(5.1); await this.dialog(HARTA.akhir);
  }
}
const BUTIR = new THREE.IcosahedronGeometry(0.17, 2);
