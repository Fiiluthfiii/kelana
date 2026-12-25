// Stik PS4 dan PS5 lewat Gamepad API, tersambung dengan kabel USB atau Bluetooth.
// Saat menyelam, tombolnya diterjemahkan ke tombol keyboard yang sudah ada, jadi semua aturan mainnya tetap satu.
// Saat ada jendela atau di layar judul, stik memindahkan bingkai pilihan dari tombol ke tombol.
import { LAYAR, titik } from "./layar";

const { abs, max, hypot, sign } = Math;
/** aktif = kendali terakhir yang dipakai adalah stik. x kanan, y bawah, naik ke atas, semuanya -1 sampai 1. */
export const STIK = { aktif: false, x: 0, y: 0, naik: 0 };

const gambar = (isi: string, nama: string) => `<svg class="ps" viewBox="0 0 20 20" role="img" aria-label="${nama}">${isi}</svg>`;
const SILANG = gambar(`<path d="M4 4l12 12M16 4 4 16"/>`, "silang"), BULAT = gambar(`<circle cx="10" cy="10" r="7"/>`, "bulat"), KOTAK = gambar(`<path d="M4 4h12v12H4z"/>`, "kotak"), SEGITIGA = gambar(`<path d="M10 3l7.500 13h-15z"/>`, "segitiga");
/** Huruf keyboard di layar dan padanannya di stik. */
export const PADANAN: Record<string, string> = { E: SILANG, G: BULAT, Q: KOTAK, F: SEGITIGA, R: "L1", Shift: "R1" };

// Nomor tombol menurut susunan standar Gamepad API.
const B = { silang: 0, bulat: 1, kotak: 2, segitiga: 3, L1: 4, R1: 5, L2: 6, R2: 7, share: 8, options: 9, atas: 12, bawah: 13, kiri: 14, kanan: 15, sentuh: 17 };
const TOMBOL: [number, string][] = [[B.silang, "KeyE"], [B.bulat, "KeyG"], [B.kotak, "KeyQ"], [B.segitiga, "KeyF"], [B.L1, "KeyR"], [B.R1, "ShiftLeft"], [B.share, "KeyJ"], [B.sentuh, "KeyJ"]];
type Arah = "" | "atas" | "bawah" | "kiri" | "kanan";

/** Ruang diam di tengah, supaya stik yang sudah agak longgar tidak menggerakkan kapal sendiri. */
function halus(x = 0, y = 0, mati = 0.18): [number, number] { const d = hypot(x, y); if (d < mati) return [0, 0]; const k = Math.min(1, (d - mati) / (0.95 - mati)) / d; return [x * k, y * k]; }

export class Stik {
  private lama: boolean[] = []; private ditekan = new Set<string>(); private pakai = -1; private asing = false;
  private lapis: HTMLElement | null = null; private kini: HTMLElement | null = null; private letak = { x: 0, y: 0 }; private ingat = new WeakMap<HTMLElement, HTMLElement>();
  private arah: Arah = ""; private ulang = 0; private tunggu = 0; private waktu = 0; private sapa = true;

  constructor(private ui: { terbuka: number; pesan: (t: string, lama?: number) => void }) {
    addEventListener("gamepaddisconnected", (e) => { if (e.gamepad.index !== this.pakai) return; this.lepas(); this.pakai = -1; this.tandai(false); ui.pesan("Stik terputus. Sambungkan lagi, atau lanjut dengan keyboard dan mouse."); });
    addEventListener("blur", () => this.lepas());
    // Begitu mouse atau keyboard dipakai lagi, petunjuk di layar ikut kembali.
    addEventListener("keydown", (e) => { if (e.isTrusted) this.tandai(false); }, true); addEventListener("pointerdown", (e) => { if (e.isTrusted) this.tandai(false); }, true);
  }

  private tandai(v: boolean) {
    if (STIK.aktif === v) return; STIK.aktif = v; if (!v) this.sorot(null);
    document.querySelectorAll<HTMLElement>(".alat kbd").forEach((k) => { k.dataset.k ??= k.textContent!; k.innerHTML = v ? PADANAN[k.dataset.k] : k.dataset.k; });
  }
  private kunci(kode: string, turun: boolean) { if (turun) this.ditekan.add(kode); else if (!this.ditekan.delete(kode)) return; dispatchEvent(new KeyboardEvent(turun ? "keydown" : "keyup", { code: kode, cancelable: true })); }
  private lepas() { for (const k of [...this.ditekan]) this.kunci(k, false); STIK.x = STIK.y = STIK.naik = 0; }

  private pilihStik(): Gamepad | null {
    const semua = [...(navigator.getGamepads?.() ?? [])].filter((p): p is Gamepad => !!p?.connected), kenal = semua.filter((p) => p.mapping === "standard");
    if (!kenal.length) { if (!this.asing && semua.some((p) => p.buttons.some((b) => b.pressed))) { this.asing = true; this.ui.pesan("Browser ini belum mengenali susunan tombol stikmu. Coba buka game ini di Chrome atau Edge.", 9000); } return null; }
    const baru = kenal.find((p) => p.index !== this.pakai && p.buttons.some((b) => b.pressed)); if (baru && !kenal.find((p) => p.index === this.pakai)?.buttons.some((b) => b.pressed)) { this.lepas(); this.lama = []; this.pakai = baru.index; }
    return kenal.find((p) => p.index === this.pakai) ?? null;
  }

  /** Dipanggil tiap bingkai. */
  perbarui() {
    const p = document.hasFocus() ? this.pilihStik() : null, kini = performance.now(), dt = Math.min(0.05, (kini - this.waktu) / 1000); this.waktu = kini; if (!p) return;
    const tekan = p.buttons.map((b) => b.pressed), baru = (i: number) => !!tekan[i] && !this.lama[i], [x, y] = halus(p.axes[0], p.axes[1]), kanan = halus(0, p.axes[3])[1], tarik = (i: number) => max(0, (p.buttons[i]?.value ?? 0) - 0.08) / 0.92;
    if (tekan.some((v, i) => v && !this.lama[i]) || hypot(x, y) > 0.3 || abs(kanan) > 0.3) this.tandai(true);
    for (const [i, kode] of TOMBOL) if (!tekan[i] && this.lama[i]) this.kunci(kode, false);

    const lapis = this.cariLapis(), pindah = lapis !== this.lapis;
    if (lapis) {
      STIK.x = STIK.y = STIK.naik = 0;
      const arah: Arah = tekan[B.atas] ? "atas" : tekan[B.bawah] ? "bawah" : tekan[B.kiri] ? "kiri" : tekan[B.kanan] ? "kanan" : hypot(x, y) < 0.5 ? "" : abs(x) > abs(y) ? (x > 0 ? "kanan" : "kiri") : y > 0 ? "bawah" : "atas";
      // Jendela baru: stik yang masih terdorong dan jempol yang masih menekan jangan langsung memilih sesuatu.
      if (pindah) { this.lapis = lapis; this.kini = null; this.tunggu = kini + 350; this.arah = arah; this.ulang = Infinity; }
      if (STIK.aktif) this.menu(lapis, baru, arah, kanan, dt, kini);
    } else {
      if (pindah) { this.sorot(null); this.lapis = null; }
      if (this.sapa && STIK.aktif && document.querySelector("#ui .b-menu") && !document.querySelector("#ui .b-menu")!.closest("[hidden]")) { this.sapa = false; this.ui.pesan("Stik tersambung! Stik kiri untuk berenang, stik kanan untuk naik dan turun.", 7000); }
      const dx = (tekan[B.kanan] ? 1 : 0) - (tekan[B.kiri] ? 1 : 0), dy = (tekan[B.bawah] ? 1 : 0) - (tekan[B.atas] ? 1 : 0), naik = -kanan + tarik(B.R2) - tarik(B.L2);
      STIK.x = dx || x; STIK.y = dy || y; STIK.naik = abs(naik) > 1 ? sign(naik) : naik;
      for (const [i, kode] of TOMBOL) if (baru(i)) this.kunci(kode, true);
      if (baru(B.options)) { const m = document.querySelector<HTMLElement>("#ui .b-menu"); if (m && !m.closest("[hidden]")) m.click(); }
    }
    this.lama = tekan;
  }

  // ---------- jendela dan layar judul ----------
  private cariLapis() { return [...document.querySelectorAll<HTMLElement>("#ui > .tirai, #ui > .radio")].at(-1) ?? (this.ui.terbuka ? null : document.querySelector<HTMLElement>("#ui > main.judul:not(.muat)")); }
  private daftar(l: HTMLElement) { return [...l.querySelectorAll<HTMLElement>("button, a[href], input[type=checkbox]")].filter((e) => !e.closest("[hidden]") && !(e as HTMLButtonElement).disabled && e.getClientRects().length > 0); }
  private tengah(e: HTMLElement) { const r = e.getBoundingClientRect(), a = titik({ clientX: r.left, clientY: r.top }), b = titik({ clientX: r.right, clientY: r.bottom }); return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, l: abs(b.x - a.x) / 2, t: abs(b.y - a.y) / 2 }; }
  private sorot(e: HTMLElement | null, gulir = true) {
    if (this.kini !== e || !e) document.querySelectorAll(".pilihan-stik").forEach((x) => x.classList.remove("pilihan-stik")); this.kini = e; if (!e) return;
    e.classList.add("pilihan-stik"); if (this.lapis) this.ingat.set(this.lapis, e); if (gulir) e.scrollIntoView({ block: "nearest", inline: "nearest" }); this.letak = this.tengah(e);
  }
  /** Pilihan pertama di sebuah jendela. Untuk pertanyaan yang bisa menghapus sesuatu, mulai dari jawaban yang aman. */
  private awal(l: HTMLElement, d: HTMLElement[]) {
    const lama = this.ingat.get(l); if (lama && d.includes(lama)) return lama;
    for (const s of ["[role=alertdialog] .tidak", ".armada [aria-pressed=true]", ".petak button", ".pilih button", ".menu .isi button", ".tombol:not(.kedua)"]) { const e = l.querySelector<HTMLElement>(s); if (e && d.includes(e)) return e; }
    return d[0] ?? null;
  }
  private dekat(d: HTMLElement[]) { let e: HTMLElement | null = null, j = Infinity; for (const c of d) { const p = this.tengah(c), n = hypot(p.x - this.letak.x, p.y - this.letak.y); if (n < j) { j = n; e = c; } } return e; }
  private geser(l: HTMLElement, d: HTMLElement[], arah: Arah) {
    // Pilihannya bisa ada di luar layar. Searah dengan dorongan: gulung pelan ke sana supaya teksnya terbaca. Berlawanan: mulai lagi dari yang paling tengah.
    const y = this.tengah(this.kini!).y, luar = y > LAYAR.t - 20 ? 1 : y < 20 ? -1 : 0;
    if (luar && (arah === "bawah" ? 1 : arah === "atas" ? -1 : 0) === luar) { this.gulung(l, luar * 130); return; }
    if (luar) { this.letak = { x: LAYAR.l / 2, y: LAYAR.t / 2 }; this.sorot(this.dekat(d)); return; }
    const a = this.tengah(this.kini!), datar = arah === "kiri" || arah === "kanan", s = arah === "kanan" || arah === "bawah" ? 1 : -1; let e: HTMLElement | null = null, j = Infinity;
    for (const c of d) {
      if (c === this.kini) continue; const p = this.tengah(c), maju = (datar ? p.x - a.x : p.y - a.y) * s; if (maju < 4) continue;
      // Jarak menyamping dihitung dari tepi ke tepi, jadi tombol lebar tetap terasa sejajar.
      const celah = max(0, datar ? abs(p.y - a.y) - p.t - a.t : abs(p.x - a.x) - p.l - a.l), miring = datar ? abs(p.y - a.y) : abs(p.x - a.x); if (datar && celah > 0) continue;
      const n = maju + celah * 3 + miring * 0.3; if (n < j) { j = n; e = c; }
    }
    if (e) this.sorot(e); else if (!datar) this.gulung(l, s * 110);
  }
  private gulung(l: HTMLElement, y: number) { const k = [...l.querySelectorAll<HTMLElement>("*"), l].find((e) => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)); if (k) k.scrollTop += y; }
  private menu(l: HTMLElement, baru: (i: number) => boolean, arah: Arah, kanan: number, dt: number, kini: number) {
    const d = this.daftar(l); if (!this.kini) this.sorot(this.awal(l, d), false); else if (!d.includes(this.kini)) this.sorot(this.dekat(d));
    if (arah !== this.arah) { this.arah = arah; this.ulang = 0; }
    if (arah && this.kini && kini >= this.ulang) { this.ulang = kini + (this.ulang ? 130 : 380); this.geser(l, d, arah); }
    if (kanan) this.gulung(l, kanan * 900 * dt);
    if (kini < this.tunggu) return;
    if (baru(B.silang)) this.kini?.click();
    else if (baru(B.bulat) || (baru(B.options) && l.querySelector(".menu"))) dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", cancelable: true }));
    else if (baru(B.segitiga)) l.querySelector<HTMLElement>(".baca, .suara")?.click();
    else if (baru(B.L1) || baru(B.R1)) { const t = [...l.querySelectorAll<HTMLElement>(".tab button")], i = t.findIndex((e) => e.getAttribute("aria-pressed") === "true"); if (t.length) t[(i + (baru(B.R1) ? 1 : -1) + t.length) % t.length].click(); }
  }
}
