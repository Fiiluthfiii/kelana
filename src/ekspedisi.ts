// Mesin ekspedisi: memilih, menjalankan bagian demi bagian, menyimpan kemajuan, dan memberi hadiah.
import { aturHiasan } from "./armada";
import { BAGIAN, INFO, PETA_ROBEK, UNDANGAN, type IdEkspedisi } from "./cerita-ekspedisi";
import { BOTOL, RADIO, RADIO_LIMA, SURAT, UNDANG_RADIO, type JenisRadio } from "./cerita-ekspedisi-2";
import { Arkeolog } from "./ekspedisi-arkeolog";
import { Detektif } from "./ekspedisi-detektif";
import { Gunung } from "./ekspedisi-gunung";
import { Harta } from "./ekspedisi-harta";
import { Malam } from "./ekspedisi-malam";
import { Monster } from "./ekspedisi-monster";
import { Penolong } from "./ekspedisi-penolong";
import type { Game } from "./game";
import { Percikan, type Lakon } from "./lakon";
import { Radio, undiRadio } from "./panggilan";
import { simpan, sudahLewat } from "./progres";
import { ekspedisiSelesai, potongPeta, terkunci } from "./skor";
import { bunyi } from "./suara";
import { kartuHadiah, kartuRadio, pilihEkspedisi, potonganPeta } from "./ui-ekspedisi";

const NASKAH: Record<IdEkspedisi, new (g: Game) => Lakon> = { detektif: Detektif, penolong: Penolong, arkeolog: Arkeolog, malam: Malam, monster: Monster, gunung: Gunung, harta: Harta };
/** Ekspedisi yang ceritanya sendiri sudah menemukan botol berisi peta. */
const BOTOL_DI_CERITA: IdEkspedisi[] = ["detektif", "penolong", "arkeolog"];

export class Ekspedisi {
  kini: Lakon | null = null; id: IdEkspedisi | null = null; bagian = 0; /** Panggilan radio yang sedang dikerjakan. */ radio: JenisRadio | null = null; readonly percik: Percikan; private gelap = 0;
  constructor(private g: Game) { this.percik = new Percikan(g.dunia.scene); }
  get terbuka() { return sudahLewat(this.g.progres, "antarBadut"); }
  get judul() { if (this.radio) return { bab: "Panggilan radio", judul: RADIO[this.radio].judul }; const i = INFO[this.id!]; return { bab: `${i.nama}, bagian ${this.bagian + 1} dari ${BAGIAN}`, judul: i.bagian[this.bagian] }; }

  /** Saat permainan dibuka lagi: teruskan ekspedisi yang tadi ditinggal. */
  async lanjutkan() { const p = this.g.progres; this.hias(); this.tombol(); if (p.jalan && this.terbuka && (p.ekspedisi[p.jalan] ?? 0) < BAGIAN) { void this.mulai(p.jalan); return true; } p.jalan = null; if (this.terbuka && !Object.keys(p.ekspedisi).length) this.g.ui.pesan("Ada ekspedisi baru! Tekan tombol Ekspedisi kapan saja kamu mau.", 8000); return false; }
  tombol() { this.g.ui.tombolEkspedisi(this.terbuka, this.terbuka && !Object.keys(this.g.progres.ekspedisi).length && !this.kini); }
  async undang() { await this.g.ui.dialog(UNDANGAN); this.tombol(); }
  hias() { aturHiasan(ekspedisiSelesai(this.g.progres).map((id) => INFO[id].hadiah)); this.g.kapal.hias(); }

  async pilih() {
    const g = this.g; if (!this.terbuka) { g.ui.pesan("Bantu ikan badut pulang dulu, ya. Setelah itu ekspedisi terbuka."); return; }
    const hasil = await pilihEkspedisi(g.ui, g.progres, this.id, () => this.hias(), !!this.radio); if (hasil === "radio") { await this.jawabRadio(); return; } if (hasil === "henti") { const r = this.radio; this.henti(); g.ui.pesan(r ? "Radio ditutup. Panggilan lain selalu menunggumu." : "Ekspedisi disimpan. Kamu bisa meneruskannya kapan saja."); void g.cekMisi(); } else if (hasil && hasil !== this.id) await this.mulai(hasil);
  }

  async mulai(id: IdEkspedisi) {
    const g = this.g, p = g.progres; if (terkunci(p, id)) return; if (this.kini) this.henti();
    const sudah = p.ekspedisi[id] ?? 0, ulang = sudah >= BAGIAN; this.id = id; this.bagian = ulang ? 0 : sudah; const k = (this.kini = new NASKAH[id](g)); g.mulaiEkspedisi(); if (!ulang) { p.jalan = id; if (!p.ekspedisi[id]) simpan(p); } this.tombol();
    for (; this.bagian < BAGIAN; ) {
      k.bersih(); g.tampilMisi(); g.ui.babak(`Bagian ${this.bagian + 1}`, INFO[id].bagian[this.bagian]); bunyi.babak(); try { await k.bagian(this.bagian); } catch (e) { if (this.kini === k) { console.error(e); this.henti(); g.ui.pesan("Ekspedisinya tersendat. Kemajuanmu aman, coba buka lagi lewat tombol Ekspedisi.", 8000); void g.cekMisi(); } return; }
      if (this.kini !== k) return; this.bagian++; if (!ulang) { p.ekspedisi[id] = this.bagian; if (this.bagian === BAGIAN) p.jalan = null; simpan(p); } if (this.bagian < BAGIAN) bunyi.temu();
    }
    // Hadiah: satu potong peta dan satu hiasan kapal.
    const semua = ekspedisiSelesai(p), n = semua.filter((x) => x !== "harta").length; k.bersih(); this.bagian = BAGIAN - 1; g.tampilMisi(); if (!ulang) { bunyi.misi(); if (id !== "harta") { if (!BOTOL_DI_CERITA.includes(id)) await g.ui.dialog(BOTOL); if (n <= PETA_ROBEK.length) await potonganPeta(g.ui, potongPeta(p), PETA_ROBEK[n - 1]); else await g.ui.dialog(SURAT); } }
    this.hias(); bunyi.hadiah(); await kartuHadiah(g.ui, INFO[id], ulang); this.percik.sembur(g.pos.clone().setY(g.pos.y + 2), 26, { jenis: "kilau", warna: 0xffd75e, besar: [1.6, 0.2], laju: 7, lama: 1.8 });
    if (!ulang && semua.length === 1) await g.ui.dialog([UNDANG_RADIO]); this.henti(); await g.cekMisi();
  }
  /** Misi pendek tanpa akhir. Tiap panggilan yang selesai langsung tersimpan. */
  async jawabRadio() {
    const g = this.g, p = g.progres; if (this.kini) this.henti();
    for (;;) {
      const jenis = undiRadio(), k = (this.kini = new Radio(g, jenis)), N = RADIO[jenis]; this.radio = jenis; this.id = null; g.mulaiEkspedisi(); this.tombol(); k.bersih(); g.tampilMisi(); g.ui.babak("Panggilan radio", N.judul); bunyi.babak(); try { await k.bagian(); } catch (e) { if (this.kini === k) { console.error(e); this.henti(); g.ui.pesan("Radionya tersendat. Coba panggil lagi, ya."); void g.cekMisi(); } return; }
      if (this.kini !== k) return; k.bersih(); g.tampilMisi(); p.radio++; simpan(p); bunyi.misi(); const lagi = await kartuRadio(g.ui, N.judul, N.akhir, p.radio); if (this.kini !== k) return; if (p.radio % 5 === 0) await g.ui.dialog([RADIO_LIMA]); if (!lagi) break;
    }
    this.henti(); await g.cekMisi();
  }
  /** Tinggalkan ekspedisi. Bagian yang sudah selesai tetap tersimpan. */
  henti() { const k = this.kini, p = this.g.progres; this.kini = null; this.id = this.radio = null; if (k) { k.mati = true; k.bersih(); } if (p.jalan) { p.jalan = null; simpan(p); } this.tombol(); this.g.selesaiEkspedisi(); }

  /** Tombol Pindai sedang dipinjam ekspedisi (misalnya jadi tombol Gelembung). */
  tekan() { const a = this.kini?.aksi; if (!a) return false; a.jalan(); return true; }
  perbarui(dt: number, bebas: boolean) {
    this.percik.perbarui(dt); const k = this.kini; k?.perbarui(dt, bebas || !!this.g.bioskop); this.g.ui.aksi(this.kini?.aksi ?? null);
    const mau = this.kini?.gelap ?? 0; if (Math.abs(mau - this.gelap) > 0.001) this.gelap += (mau - this.gelap) * (1 - Math.exp(-0.9 * dt)); this.g.dunia.gelap = this.gelap;
  }
}
