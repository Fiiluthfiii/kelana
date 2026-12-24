// Tampilan di atas dunia 3D: HUD, radio, jurnal, dan teka-teki.
import { LOGO } from "./merek";
import { BIOTA, KET_ZONA, NAMA_ZONA, cariBiota, type IdBiota, type Zona } from "./biota";
import { MISI, RANTAI, SKILL, type IdSkill, type Skill } from "./cerita";
import { ARMADA, sebut, type IdKapal } from "./armada";
import { LAYAR, layarPenuh, titik } from "./layar";
import { akun } from "./akun";
import { bukaPapan, pojokAkun, yakin } from "./papan";
import { bacakan, berhentiBaca, bunyi } from "./suara";

const akar = document.getElementById("ui")!;
function buat<T extends HTMLElement = HTMLElement>(html: string, induk: HTMLElement = akar): T {
  const t = document.createElement("template"); t.innerHTML = html.trim();
  const e = t.content.firstElementChild as T; induk.append(e); return e;
}
const q = <T extends HTMLElement = HTMLElement>(e: HTMLElement, s: string) => e.querySelector<T>(s)!;

const NENEK = `<svg viewBox="0 0 120 120" role="img" aria-label="Nenek Sagara"><path d="M10 120c4-30 24-38 50-38s46 8 50 38z" fill="#d6604d"/><path d="M44 78h32v16q-16 12-32 0z" fill="#b97a50"/><circle cx="60" cy="17" r="13" fill="#ddd9d2"/><ellipse cx="60" cy="50" rx="35" ry="36" fill="#ece9e3"/><ellipse cx="60" cy="58" rx="28" ry="30" fill="#c98a5e"/><path d="M32 52q6-24 28-22 22-2 28 22-12-14-28-13-16-1-28 13z" fill="#ece9e3"/><g fill="none" stroke="#2b3a42" stroke-width="2.6"><circle cx="48" cy="59" r="9.5"/><circle cx="73" cy="59" r="9.5"/><path d="M57.500 58q3-2 6 0"/></g><circle cx="48" cy="60" r="3.200" fill="#201713"/><circle cx="73" cy="60" r="3.200" fill="#201713"/><path d="M49 75q11 10 23 0" fill="none" stroke="#7a3a28" stroke-width="3" stroke-linecap="round"/><path d="M25 58a35 38 0 0 1 70 0" fill="none" stroke="#ffc53d" stroke-width="5"/><rect x="18" y="52" width="11" height="20" rx="5" fill="#e8553f"/><rect x="91" y="52" width="11" height="20" rx="5" fill="#e8553f"/><path d="M24 72q4 18 22 17" fill="none" stroke="#2b3a42" stroke-width="3"/><circle cx="47" cy="89" r="4" fill="#2b3a42"/></svg>`;

const IKON: Record<string, string> = {
  fito: `<svg viewBox="0 0 100 80"><circle cx="78" cy="16" r="11" fill="#ffc53d"/><g fill="#6fbf5a" stroke="#357a3c" stroke-width="3"><circle cx="28" cy="34" r="14"/><rect x="42" y="46" width="42" height="18" rx="9"/><circle cx="20" cy="64" r="8"/></g><g fill="#2f6b36"><circle cx="28" cy="34" r="5"/><circle cx="56" cy="55" r="4"/><circle cx="70" cy="55" r="4"/></g></svg>`,
  zoo: `<svg viewBox="0 0 100 80"><g fill="none" stroke="#d0603f" stroke-width="3" stroke-linecap="round"><path d="M66 32Q74 8 38 6M66 44q10 24-26 30M44 52l-6 14M52 54l-3 16M20 40L6 32M20 42L6 50"/></g><ellipse cx="50" cy="40" rx="30" ry="15" fill="#f4a07c"/><circle cx="68" cy="37" r="5" fill="#27323a"/></svg>`,
  cumi: `<svg viewBox="0 0 100 80"><g fill="none" stroke="#c95068" stroke-width="5" stroke-linecap="round"><path d="M38 34Q20 22 6 26M38 38Q20 34 4 40M38 42Q20 46 6 54M38 46Q24 58 12 66"/></g><path d="M36 28q34-10 58 12-24 22-58 12z" fill="#ea7d8c"/><path d="M74 28l14-14 6 26-6 26-14-14z" fill="#d9607a"/><circle cx="44" cy="40" r="6" fill="#fff"/><circle cx="43" cy="40" r="3.500" fill="#1b2430"/></svg>`,
};

type Tombol = "sonar" | "lampu" | "turbo" | "umpan";
interface Aksi { pindai: () => void; lampu: () => void; sonar: () => void; turbo: () => void; umpan: () => void; antar: () => void; jurnal: () => void; kemampuan: () => void; suara: () => string; kapal: () => void }
const KUNCI_BACA = "selam-bacakan";
let bacaOtomatis = false; try { bacaOtomatis = localStorage.getItem(KUNCI_BACA) === "1"; } catch { /* mode privat */ }
/** Huruf tombol keyboard tidak perlu disebut di HP. */
const caraPakai = (k: Skill) => (LAYAR.sentuh ? k.cara.replace(/ \([^)]*\)/, "") : k.cara);
const angka = (n: number) => n.toLocaleString("id-ID");
/** Hanya menulis ke halaman kalau nilainya berubah, supaya HUD tidak memberatkan tiap bingkai. */
const lalu = new WeakMap<Element, Record<string, string>>();
function pasang(e: HTMLElement | SVGElement, k: string, v: string) { let o = lalu.get(e); if (!o) lalu.set(e, (o = {})); if (o[k] === v) return; o[k] = v; if (k === "teks") e.textContent = v; else e.style.setProperty(k, v); }

export class UI {
  potret = {} as Record<IdBiota, string>;
  /** Berapa jendela yang sedang terbuka. Selama > 0, kapal diam dan oksigen tidak berkurang. */
  terbuka = 0;
  private lanjutkan: (() => void) | null = null;
  private hud: HTMLElement; private pesanEl: HTMLElement; private zonaEl: HTMLElement; private bidik: HTMLElement; private arah: HTMLElement; private arahGema: HTMLElement[]; private kelam: HTMLElement;
  private pesanTimer = 0; private zonaTimer = 0; private ob: HTMLElement; private jarum: HTMLElement; private batasEl: HTMLElement; private oksigenEl: HTMLElement; private antarEl: HTMLElement; private bidikTeks: HTMLElement; private bidikIsi: SVGElement;

  constructor(aksi: Aksi) {
    this.hud = buat(`<div hidden>
      <section class="misi" aria-live="polite"><small></small><h2></h2><p></p><div class="maju" hidden><div class="rel"><i></i></div><span></span></div></section>
      <div class="ukur" aria-hidden="true"><div class="batang"><div class="batas"></div></div><div class="jarum"></div></div>
      <div class="oksigen">Oksigen<div class="rel"><i></i></div></div>
      <div class="atas"><button class="b-jurnal">Jurnal</button><button class="b-skill">Kemampuan</button><button class="b-kapal">Kapal</button><button class="b-cara">Cara main</button><button class="b-papan" hidden>Peringkat</button><button class="b-suara">Suara nyala</button><button class="b-menu">Menu</button></div>
      <div class="tuas" role="application" aria-label="Tuas kemudi: dorong untuk berenang dan berbelok"><div class="alas"><i></i></div></div>
      <div class="alat"><div class="sisi"><button class="umpan" hidden>Pancing<kbd>F</kbd></button><button class="turbo" hidden>Turbo<kbd>Shift</kbd></button><button class="sonar" hidden>Sonar<kbd>R</kbd></button><button class="lampu" hidden>Lampu<kbd>Q</kbd></button></div><div class="selami"><button class="naik"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg>Naik</button><button class="turun">Turun<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button></div><div class="utama"><button class="antar" hidden>Antar aku<kbd>G</kbd></button><button class="pindai">Pindai<kbd>E</kbd></button></div></div></div>`);
    this.bidik = buat(`<div class="bidik" hidden><svg viewBox="0 0 84 84"><circle class="dasar" cx="42" cy="42" r="38"/><circle class="isi" cx="42" cy="42" r="38" pathLength="100" stroke-dasharray="0 100"/></svg><span></span></div>`);
    this.arah = buat(`<div class="arah" hidden><i></i><span></span></div>`); this.arahGema = [0, 1, 2].map(() => buat(`<div class="arah gema" hidden><i></i><span></span></div>`));
    this.zonaEl = buat(`<div class="zona"></div>`);
    this.pesanEl = buat(`<div class="pesan" role="status"></div>`);
    this.kelam = buat(`<div class="kelam"></div>`);
    this.ob = q(this.hud, ".oksigen"); this.jarum = q(this.hud, ".jarum"); this.batasEl = q(this.hud, ".batas"); this.oksigenEl = q(this.ob, "i"); this.antarEl = q(this.hud, ".antar"); this.bidikTeks = q(this.bidik, "span"); this.bidikIsi = this.bidik.querySelector(".isi")!;
    const ketuk = (s: string, f: () => void) => { const b = q(this.hud, s); b.onclick = () => { b.blur(); if (!this.terbuka) f(); }; };
    // Tombol permainan bereaksi begitu disentuh. Ini juga yang membuatnya jalan selagi jempol lain memegang tuas.
    for (const [s, f] of [[".pindai", aksi.pindai], [".turbo", aksi.turbo], [".lampu", aksi.lampu], [".sonar", aksi.sonar], [".umpan", aksi.umpan], [".antar", aksi.antar]] as const) { const b = q(this.hud, s); b.addEventListener("pointerdown", (e) => { e.preventDefault(); if (!this.terbuka) f(); }); b.onclick = (e) => { b.blur(); if (e.detail === 0 && !this.terbuka) f(); }; }
    ketuk(".b-jurnal", aksi.jurnal); ketuk(".b-skill", aksi.kemampuan); ketuk(".b-kapal", aksi.kapal); ketuk(".b-cara", () => void this.cara()); ketuk(".b-papan", () => void bukaPapan(this));
    const suara = () => (q(this.hud, ".b-suara").textContent = aksi.suara()); ketuk(".b-suara", suara); ketuk(".b-menu", () => void this.menu(suara)); this.kemudi();
    addEventListener("keydown", (e) => {
      if (!this.lanjutkan || e.repeat) return;
      if (document.activeElement instanceof HTMLInputElement && e.code !== "Escape") return;
      if (["Enter", "Space", "Escape"].includes(e.code) && !(document.activeElement instanceof HTMLButtonElement && e.code !== "Escape")) { e.preventDefault(); this.lanjutkan(); }
    });
  }

  /** Dorongan tuas (x kanan, y bawah, -1 sampai 1) dan tombol Naik/Turun. Dibaca game tiap bingkai. */
  readonly setir = { x: 0, y: 0, naik: 0 };
  private kemudi() {
    const tuas = q(this.hud, ".tuas"), alas = q(tuas, ".alas"), kenop = q(tuas, "i"), s = this.setir; let jari = -1;
    const gerak = (e: PointerEvent) => {
      const k = alas.getBoundingClientRect(), a = titik(e), b = titik({ clientX: k.left + k.width / 2, clientY: k.top + k.height / 2 }), R = k.width * 0.36;
      let x = (a.x - b.x) / R, y = (a.y - b.y) / R; const d = Math.hypot(x, y); if (d > 1) { x /= d; y /= d; }
      kenop.style.transform = `translate(${(x * R).toFixed(1)}px,${(y * R).toFixed(1)}px)`;
      const p = Math.min(d, 1), kuat = p < 0.14 ? 0 : (p - 0.14) / 0.86 / p; s.x = x * kuat; s.y = y * kuat; // sedikit ruang diam di tengah
    };
    const lepas = (e?: PointerEvent) => { if (e && e.pointerId !== jari) return; jari = -1; s.x = s.y = 0; kenop.style.transform = ""; tuas.classList.remove("pegang"); };
    tuas.addEventListener("pointerdown", (e) => { if (jari !== -1) return; e.preventDefault(); jari = e.pointerId; try { tuas.setPointerCapture(jari); } catch { /* jari sudah lepas */ } tuas.classList.add("pegang", "tahu"); gerak(e); });
    tuas.addEventListener("pointermove", (e) => { if (e.pointerId === jari) gerak(e); });
    for (const n of ["pointerup", "pointercancel", "lostpointercapture"] as const) tuas.addEventListener(n, lepas);
    for (const [n, arah] of [[".naik", 1], [".turun", -1]] as const) {
      const b = q(this.hud, n), henti = () => { if (s.naik === arah) s.naik = 0; b.classList.remove("tekan"); };
      b.addEventListener("pointerdown", (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* jari sudah lepas */ } s.naik = arah; b.classList.add("tekan"); });
      for (const k of ["pointerup", "pointercancel", "lostpointercapture"] as const) b.addEventListener(k, henti);
    }
    const semua = () => { lepas(); s.naik = 0; this.hud.querySelectorAll(".tekan").forEach((b) => b.classList.remove("tekan")); };
    addEventListener("blur", semua); document.addEventListener("visibilitychange", () => { if (document.hidden) semua(); });
  }

  /** Di HP, tombol yang jarang dipakai dikumpulkan di sini supaya layarnya lega. */
  private menu(suara: () => string) {
    return this.jendela(`<div class="tirai"><section class="kertas menu" role="dialog" aria-label="Menu"><div class="kepala"><h2>Menu</h2><button class="tombol tutup">Tutup</button></div><div class="isi"><button data-b=".b-kapal">Pilih kapal</button><button data-b=".b-skill">Kemampuan</button><button data-b=".b-cara">Cara main</button>${akun.siap ? `<button data-b=".b-papan">Peringkat</button>` : ""}<button class="s">${q(this.hud, ".b-suara").textContent}</button></div></section></div>`, (e, tutup) => {
      q(e, ".tutup").onclick = tutup; const s = q(e, ".s"); s.onclick = () => { s.textContent = suara(); };
      e.querySelectorAll<HTMLElement>("[data-b]").forEach((b) => (b.onclick = () => { tutup(); q(this.hud, b.dataset.b!).click(); }));
    });
  }

  tampilHud(v: boolean) { q(this.hud, ".b-papan").hidden = !akun.siap; this.hud.hidden = !v; if (!v) { this.bidik.hidden = true; this.arah.hidden = true; this.gema([]); } }
  misi(bab: string, judul: string, tugas: string, isi: number, dari: number) {
    const e = q(this.hud, ".misi"); q(e, "small").textContent = bab; q(e, "h2").textContent = judul; q(e, "p").textContent = sebut(tugas);
    const m = q(e, ".maju"); m.hidden = !dari; if (dari) { q(m, "i").style.transform = `scaleX(${isi / dari})`; q(m, "span").textContent = `${isi} dari ${dari}`; }
  }
  ukur(m: number, bagian: number, oksigen: number, batas: number) {
    pasang(this.jarum, "top", `${(bagian * 100).toFixed(1)}%`); pasang(this.jarum, "teks", `${angka(m < 1000 ? Math.round(m) : Math.round(m / 10) * 10)} m`);
    pasang(this.batasEl, "height", `${Math.max(0, (1 - batas) * 100).toFixed(1)}%`);
    pasang(this.oksigenEl, "transform", `scaleX(${(oksigen / 100).toFixed(3)})`); this.ob.classList.toggle("tipis", oksigen < 25);
  }
  lampu(m: "putih" | "merah" | "mati") { const b = q(this.hud, ".lampu"); b.classList.toggle("merah", m === "merah"); b.classList.toggle("mati", m === "mati"); b.firstChild!.textContent = m === "mati" ? "Lampu rusak" : m === "merah" ? "Lampu merah" : "Lampu putih"; }
  /** Tombol kemampuan baru muncul setelah kemampuannya didapat. */
  alat(ada: Record<Tombol, boolean>) { for (const k of Object.keys(ada) as Tombol[]) q(this.hud, "." + k).hidden = !ada[k]; }
  /** Sejauh mana tombol sudah siap dipakai lagi (0 sampai 1). */
  jeda(k: "turbo" | "umpan", u: number) { pasang(q(this.hud, "." + k), "--siap", u.toFixed(2)); }
  antar(ada: boolean, jalan: boolean) { const b = this.antarEl; b.hidden = !ada; b.classList.toggle("jalan", jalan); const t = jalan ? "Berhenti" : "Antar aku"; if (b.firstChild!.textContent !== t) b.firstChild!.textContent = t; }
  sasaran(p: { x: number; y: number; nama: string; isi: number; baru: boolean } | null) {
    this.bidik.hidden = !p; q(this.hud, ".pindai").classList.toggle("siap", !!p?.baru); if (!p) return;
    this.bidik.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; pasang(this.bidikTeks, "teks", p.nama); this.bidik.classList.toggle("bawah", p.y < 170);
    this.bidikIsi.setAttribute("stroke-dasharray", `${p.isi * 100} 100`); this.bidikIsi.style.opacity = p.isi > 0 ? "1" : "0";
  }
  private tunjuk(a: HTMLElement, p: { x: number; y: number; teks: string } | null) { a.hidden = !p; if (p) { a.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px)`; pasang(a.lastElementChild as HTMLElement, "teks", p.teks); } }
  tujuan(p: { x: number; y: number; teks: string } | null) { this.tunjuk(this.arah, p); }
  gema(d: { x: number; y: number; teks: string }[]) { this.arahGema.forEach((a, i) => this.tunjuk(a, d[i] ?? null)); }
  pesan(t: string, lama = 5500) { this.pesanEl.textContent = sebut(t); this.pesanEl.classList.add("tampil"); clearTimeout(this.pesanTimer); this.pesanTimer = window.setTimeout(() => this.pesanEl.classList.remove("tampil"), lama); }
  zona(z: Zona) { this.zonaEl.textContent = NAMA_ZONA[z]; this.zonaEl.classList.add("tampil"); clearTimeout(this.zonaTimer); this.zonaTimer = window.setTimeout(() => this.zonaEl.classList.remove("tampil"), 3200); }
  gelapkan(v: boolean) { this.kelam.classList.toggle("tampil", v); return new Promise<void>((r) => setTimeout(r, 750)); }

  /** Buka jendela, tunggu sampai ditutup. */
  jendela(html: string, pasang: (e: HTMLElement, tutup: () => void) => void, bisaTutup = true): Promise<void> {
    this.terbuka++; const sebelum = this.lanjutkan; this.pesanEl.classList.remove("tampil");
    const e = buat(sebut(html));
    return new Promise((beres) => {
      const tutup = () => { if (!e.isConnected) return; e.remove(); this.terbuka--; this.lanjutkan = sebelum; berhentiBaca(); bunyi.klik(); beres(); };
      this.lanjutkan = bisaTutup ? tutup : null; pasang(e, tutup);
    });
  }

  fotoNenek = ""; fotoKapal = {} as Record<IdKapal, string>;
  judul(bisaLanjut: boolean, halaman: number, pilihKapal: () => void): Promise<"baru" | "lanjut"> {
    return new Promise((r) => {
      const e = buat(`<main class="judul">${LOGO}<p>Naik kapal selam pilihanmu, kenali 108 penghuni laut, dan isi kembali jurnal Nenek Sagara.</p>${bisaLanjut ? `<p class="simpanan">Jurnalmu sudah terisi ${halaman} halaman.</p>` : ""}<div class="baris">${bisaLanjut ? `<button class="tombol lanjut">Lanjutkan</button><button class="tombol kedua baru">Mulai dari awal</button>` : `<button class="tombol baru">Mulai menyelam</button>`}<button class="tombol kedua ganti-kapal">Pilih kapal</button></div></main>`); q(e, ".ganti-kapal").onclick = (x) => { (x.currentTarget as HTMLElement).blur(); if (!this.terbuka) pilihKapal(); };
      pojokAkun(this, e);
      q(e, ".baru").onclick = async () => { if (this.terbuka || (bisaLanjut && akun.pemain && !(await yakin(this, "Mulai dari awal?", "Jurnal di akunmu akan dikosongkan. Skor terbaikmu di papan peringkat tetap ada.", "Ya, mulai lagi", "Tidak jadi")))) return; void layarPenuh(); e.remove(); r("baru"); }; if (bisaLanjut) q(e, ".lanjut").onclick = () => { if (this.terbuka) return; void layarPenuh(); e.remove(); r("lanjut"); };
    });
  }

  async dialog(naskah: string[], nama = "Nenek Sagara") {
    const baris = naskah.map(sebut);
    for (let i = 0; i < baris.length; i++) await this.jendela(`<section class="radio" role="dialog" aria-label="Radio: ${nama}"><div class="wajah">${this.fotoNenek ? `<img src="${this.fotoNenek}" alt="">` : NENEK}</div><div><h3>${nama}</h3><p></p><div class="bawah"><button class="suara" aria-pressed="${bacaOtomatis}">${bacaOtomatis ? "Dibacakan" : "Bacakan"}</button><button class="tombol">${i < baris.length - 1 ? "Lanjut" : "Siap!"}</button></div></div></section>`,
      (e, tutup) => {
        q(e, "p").textContent = baris[i]; e.onclick = tutup; if (bacaOtomatis) bacakan(baris[i]);
        const b = q(e, ".suara"); b.onclick = (x) => { x.stopPropagation(); b.blur(); bacaOtomatis = !bacaOtomatis; try { localStorage.setItem(KUNCI_BACA, bacaOtomatis ? "1" : "0"); } catch { /* mode privat */ } b.textContent = bacaOtomatis ? "Dibacakan" : "Bacakan"; b.setAttribute("aria-pressed", String(bacaOtomatis)); if (bacaOtomatis) bacakan(baris[i]); else berhentiBaca(); };
      });
  }

  kartu(id: IdBiota, baru: boolean, jumlah = 0) {
    const b = cariBiota(id), baris = (k: string, v: string) => `<div><dt>${k}</dt><dd>${v}</dd></div>`;
    return this.jendela(`<div class="tirai"><section class="kertas kartu ${b.zona}" role="dialog" aria-label="${b.nama}"><div class="kiri"><div class="gambar"><img src="${this.potret[id]}" alt="${b.nama}"></div><dl>${baris("Ukuran", b.ukuran)}${baris("Makanan", b.makanan)}${baris("Tempat hidup", b.kedalaman)}</dl></div>
      <div class="kanan">${baru ? `<p class="cap">Halaman baru! ${jumlah} dari ${BIOTA.length}</p>` : ""}<h2>${b.nama}</h2><p class="latin"><em>${b.latin}</em></p><p class="label"><span>No. ${b.no}</span><span>${b.kategori}</span><span>${NAMA_ZONA[b.zona]}</span></p><p class="fakta">${b.fakta}</p><p class="cerita">${b.cerita}</p><p class="info">Baca lagi di: ${b.sumber.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${n}</a>`).join(", ")}</p></div>
      <div class="baris"><button class="tombol tutup">Lanjut</button><button class="tombol kedua baca">Bacakan</button></div></section></div>`,
      (e, tutup) => { const isi = `${b.nama}. ${b.fakta} ${b.cerita}`; q(e, ".tutup").onclick = tutup; const c = q(e, ".baca"); c.onclick = () => { c.blur(); bacakan(isi); }; if (baru && bacaOtomatis) bacakan(isi); });
  }

  private saring: Zona | "semua" = "semua";
  /** cari: dipanggil kalau anak ingin ditunjukkan arah ke biota yang belum ketemu. */
  jurnal(punya: IdBiota[], cari: (id: IdBiota) => void) {
    const ada = new Set(punya), hitung = (z: Zona | "semua") => { const d = BIOTA.filter((b) => z === "semua" || b.zona === z); return `${d.filter((b) => ada.has(b.id)).length}/${d.length}`; };
    return this.jendela(`<div class="tirai"><section class="kertas jurnal" role="dialog" aria-label="Jurnal"><div class="kepala"><h2>Jurnal Nenek</h2><button class="tombol tutup">Tutup</button></div>
      <div class="maju"><div class="rel"><i style="transform:scaleX(${punya.length / BIOTA.length})"></i></div><span>${punya.length} dari ${BIOTA.length} halaman</span></div>
      <div class="saring"><div class="tab" role="group" aria-label="Pilih zona">${(["semua", "terang", "senja", "gelap"] as const).map((z) => `<button data-z="${z}">${z === "semua" ? "Semua" : NAMA_ZONA[z]}<small>${hitung(z)}</small></button>`).join("")}</div><input type="search" placeholder="Cari nama hewan" aria-label="Cari nama hewan"></div><p class="ket"></p><div class="petak"></div></section></div>`,
      (e, tutup) => {
        q(e, ".tutup").onclick = tutup; const petak = q(e, ".petak"), kolom = q<HTMLInputElement>(e, "input");
        const isi = () => {
          const k = kolom.value.trim().toLowerCase(), d = BIOTA.filter((b) => (this.saring === "semua" || b.zona === this.saring) && (!k || (ada.has(b.id) && `${b.nama} ${b.latin} ${b.kategori}`.toLowerCase().includes(k))));
          e.querySelectorAll<HTMLElement>(".tab button").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.z === this.saring)));
          q(e, ".ket").textContent = k && !d.length ? "Belum ada di jurnalmu. Mungkin hewan itu masih menunggu ditemukan." : this.saring === "semua" ? "Pilih gambar gelap untuk minta ditunjukkan arahnya." : KET_ZONA[this.saring] + ".";
          petak.innerHTML = d.map((b) => `<button data-id="${b.id}" class="${b.zona}${ada.has(b.id) ? "" : " belum"}"><div class="gambar"><img src="${this.potret[b.id]}" alt="" decoding="async"></div><b>${ada.has(b.id) ? b.nama : "Belum ketemu"}</b><small>${ada.has(b.id) ? b.kategori : b.petunjuk}</small></button>`).join("");
        };
        isi(); kolom.oninput = isi; e.querySelectorAll<HTMLElement>(".tab button").forEach((t) => (t.onclick = () => { t.blur(); this.saring = t.dataset.z as Zona; isi(); }));
        petak.onclick = (x) => { const k = (x.target as HTMLElement).closest("button"); if (!k) return; k.blur(); const id = k.dataset.id as IdBiota; if (ada.has(id)) void this.kartu(id, false); else { tutup(); cari(id); } };
      });
  }

  skillBaru(k: Skill) {
    return this.jendela(`<div class="tirai"><section class="kertas skill ${cariBiota(k.dari).zona}" role="dialog" aria-label="${k.nama}"><p class="cap">Kemampuan baru!</p><div class="gambar"><img src="${this.potret[k.dari]}" alt=""></div><h2>${k.nama}</h2><p class="fakta">${k.ket}</p><p class="info">Ditiru dari ${cariBiota(k.dari).nama}. Cara pakai: <b>${caraPakai(k)}</b></p><div class="baris"><button class="tombol">Pasang di Kunang</button></div></section></div>`,
      (e, tutup) => { q(e, ".tombol").onclick = tutup; if (bacaOtomatis) bacakan(sebut(`Kemampuan baru! ${k.nama}. ${k.ket}`)); });
  }

  kemampuan(punya: IdSkill[]) {
    return this.jendela(`<div class="tirai"><section class="kertas jurnal" role="dialog" aria-label="Kemampuan Kunang"><div class="kepala"><h2>Kemampuan Kunang</h2><button class="tombol tutup">Tutup</button></div><p class="ket">${punya.length} dari ${SKILL.length} sudah terpasang. Semuanya meniru hewan sungguhan.</p>
      <div class="daftar">${SKILL.map((k) => { const b = cariBiota(k.dari), ada = punya.includes(k.id); return `<div class="${b.zona}${ada ? "" : " belum"}"><div class="gambar"><img src="${this.potret[k.dari]}" alt=""></div><div><b>${k.nama}</b><p>${k.ket}</p><small>${ada ? caraPakai(k) : k.tahap ? `Didapat dari misi ${MISI[k.tahap].judul}` : `Didapat setelah ${k.halaman} halaman jurnal`}</small></div></div>`; }).join("")}</div></section></div>`, (e, tutup) => (q(e, ".tutup").onclick = tutup));
  }

  /** Ketuk satu kapal, langsung dipakai. Hasilnya kapal yang dipilih, atau yang lama kalau ditutup. */
  async pilihKapal(kini: IdKapal) {
    let pilih = kini;
    await this.jendela(`<div class="tirai"><section class="kertas jurnal" role="dialog" aria-label="Pilih kapal selam"><div class="kepala"><h2>Pilih kapal selam</h2><button class="tombol tutup">Tutup</button></div><p class="ket">Semua kapal bisa menyelesaikan semua misi. Pilih yang paling kamu suka!</p><div class="armada"></div></section></div>`, (e, tutup) => {
      q(e, ".tutup").onclick = tutup; const petak = q(e, ".armada");
      petak.innerHTML = ARMADA.map((k) => `<button data-id="${k.id}" aria-pressed="${k.id === kini}"><div class="gambar"><img src="${this.fotoKapal[k.id]}" alt=""></div><b>${k.nama}</b><em>${k.tiru}</em><small>${k.fakta}</small><span>${k.lebih}</span></button>`).join("");
      petak.onclick = (x) => { const b = (x.target as HTMLElement).closest("button"); if (!b) return; pilih = b.dataset.id as IdKapal; tutup(); };
    });
    return pilih;
  }

  cara(awal = false) {
    const { sentuh } = LAYAR;
    return this.jendela(`<div class="tirai"><section class="kertas caramain" role="dialog" aria-label="Cara main"><h2>Cara main</h2><ol>
      <li><b>Berenang</b>${sentuh ? "Dorong lingkaran di kiri untuk maju dan berbelok. Tahan tombol Naik atau Turun untuk mengatur kedalaman." : "Tahan mouse di layar, dan Kunang menuju ke sana. Bisa juga pakai <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>, lalu <kbd>↑</kbd><kbd>↓</kbd> untuk naik dan turun."}</li>
      <li><b>Pindai</b>Dekati hewan sampai muncul lingkaran, lalu ${sentuh ? "ketuk hewannya atau tombol Pindai" : "klik hewannya, atau tekan <kbd>E</kbd>"}.</li>
      <li><b>Antar aku</b>Tidak tahu jalan? Tekan Antar aku, dan Kunang menyetir sendiri mengikuti panah.</li>${awal ? "" : `
      <li><b>Jurnal</b>Baca lagi semua hewan yang sudah ketemu. Pilih yang belum ketemu supaya panah menunjuk ke sana.</li>
      <li><b>Oksigen</b>Terisi lagi di permukaan dan di stasiun bercahaya. Kalau habis, Kunang diantar mengisi dan tidak ada yang hilang.</li>
      <li><b>Kapal</b>Bosan dengan kapalmu? ${sentuh ? "Buka Menu, tekan Pilih kapal," : "Tekan Kapal"} dan pilih yang lain, kapan saja.</li>`}</ol>
      <div class="baris"><button class="tombol">${awal ? "Ayo menyelam" : "Mengerti"}</button></div></section></div>`, (e, tutup) => (q(e, ".tombol").onclick = tutup));
  }

  rantai() {
    const acak = [3, 0, 4, 2, 1].map((i) => RANTAI[i]); let ke = 0;
    return this.jendela(`<div class="tirai"><section class="kertas rantai" role="dialog" aria-label="Susun rantai makanan"><h2>Siapa makan siapa?</h2><p class="info" role="status">Pilih berurutan. Mulai dari yang membuat makanannya sendiri.</p><div class="urut">${RANTAI.map((_, i) => `<div>${i + 1}</div>`).join("")}</div>
      <div class="pilih">${acak.map((r) => `<button data-id="${r.id}">${IKON[r.id] ?? `<img src="${this.potret[r.id as IdBiota]}" alt="">`}${r.nama}<small>${r.ket}</small></button>`).join("")}</div></section></div>`,
      (e, tutup) => e.querySelectorAll<HTMLButtonElement>(".pilih button").forEach((b) => (b.onclick = () => {
        const info = q(e, ".info");
        if (b.dataset.id !== RANTAI[ke].id) { bunyi.salah(); b.classList.remove("salah"); void b.offsetWidth; b.classList.add("salah"); info.textContent = ke === 0 ? "Belum tepat. Siapa yang bisa membuat makanan dari cahaya matahari?" : `Belum tepat. Siapa yang makan ${RANTAI[ke - 1].nama.toLowerCase()}?`; return; }
        const s = e.querySelectorAll<HTMLElement>(".urut div")[ke]; s.textContent = RANTAI[ke].nama; s.classList.add("isi"); b.remove(); ke++; bunyi.lampu();
        if (ke < RANTAI.length) { info.textContent = `Tepat! Lalu, siapa yang makan ${RANTAI[ke - 1].nama.toLowerCase()}?`; return; }
        bunyi.temu(); info.textContent = "Rantainya tersambung, dari matahari sampai dasar laut!";
        const t = buat(`<button class="tombol">Selesai</button>`, q(e, ".pilih")); t.onclick = tutup; this.lanjutkan = tutup;
      })), false);
  }

  tamat(jumlah: number) {
    return this.jendela(`<div class="tirai"><section class="kertas" role="dialog"><h2>Kamu sampai di titik terdalam!</h2><p style="margin-top:12px;font-size:19px">Dari terumbu karang sampai palung, semua yang hidup di laut saling terhubung. ${jumlah === BIOTA.length ? "Jurnal Nenek sudah lengkap." : `Jurnal Nenek terisi ${jumlah} dari ${BIOTA.length} halaman. Masih ada ${BIOTA.length - jumlah} penghuni laut yang menunggu ditemukan.`}</p><p class="info" style="margin-top:12px">Laut dijaga dengan hal kecil: kurangi plastik sekali pakai, buang sampah pada tempatnya, dan jangan menyentuh karang.</p><div class="baris"><button class="tombol">Terus menjelajah</button></div></section></div>`, (e, tutup) => (q(e, ".tombol").onclick = tutup));
  }
}
