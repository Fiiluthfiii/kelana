// Akun pemain: siapa yang masuk, dan menyamakan progres di perangkat dengan yang di server.
import type { IdBiota } from "./biota";
import { hapusSimpanan, muat, saatDisimpan, simpan } from "./progres";
import { halaman, gabung, hitungSkor, kosong, periksa, type Progres } from "./skor";

export interface Pemain { id: string; nama: string; hewan: IdBiota; tampil: boolean; skor: number; peringkat: number | null; progres: Progres | null }
export interface BarisPapan { nama: string; hewan: IdBiota; skor: number; halaman: number }

/** siap: server punya fitur akun. hasilMasuk: kabar setelah kembali dari Google. */
export const akun = { siap: false, pemain: null as Pemain | null, hasilMasuk: "" as "" | "ok" | "gagal" | "batal", kabar: "" as "" | "tertunda" | "keluar" | "lain" };

const KUNCI_PEMILIK = "selam-pemilik", KUNCI_GANTI = "selam-ganti";
const baca = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const tulis = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* mode privat */ } };

async function panggil(cara: string, jalur: string, isi?: unknown, batas = 8000) {
  const r = await fetch(`/api/${jalur}`, { method: cara, credentials: "same-origin", signal: AbortSignal.timeout(batas), keepalive: cara !== "GET", ...(isi === undefined ? {} : { headers: { "content-type": "application/json" }, body: JSON.stringify(isi) }) });
  if (!r.headers.get("content-type")?.includes("json")) throw new Error("bukan server Kelana Ilmu");
  return { status: r.status, isi: await r.json() };
}

{ // Bersihkan tanda ?masuk=... dari alamat supaya tidak muncul lagi saat halaman dimuat ulang.
  const u = new URL(location.href), m = u.searchParams.get("masuk");
  if (m === "ok" || m === "gagal" || m === "batal") { akun.hasilMasuk = m; u.searchParams.delete("masuk"); history.replaceState(null, "", u); }
}
// Ditanyakan sejak halaman dibuka, jadi biasanya sudah terjawab sebelum model selesai dimuat.
const tanyaServer = panggil("GET", "saya").then(({ status, isi }) => { if (status === 200 && isi.siap) { akun.siap = true; akun.pemain = isi.pemain; } }).catch(() => { /* tanpa server atau tanpa internet: main seperti biasa */ });

// ---------- mengirim progres ----------
let antre: Progres | null = null, jalan: Promise<boolean> | null = null, timer = 0;
async function kirimSekarang(): Promise<boolean> {
  clearTimeout(timer); while (jalan) await jalan; const p = antre, ini = akun.pemain; if (!p || !ini) return akun.kabar === "";
  antre = null;
  return (jalan = (async () => {
    try {
      const { status, isi } = await panggil("PUT", "progres", { progres: p, ganti: baca(KUNCI_GANTI) === p.id });
      if (status === 200) { if (akun.pemain) Object.assign(akun.pemain, { skor: isi.skor, peringkat: isi.peringkat }); if (baca(KUNCI_GANTI) === p.id) tulis(KUNCI_GANTI, null); akun.kabar = ""; return true; }
      if (status === 401) { akun.pemain = null; akun.kabar = "keluar"; return false; }
      if (status === 409 && isi.sebab === "permainan-lain") { akun.kabar = "lain"; return false; }
      throw new Error(String(status));
    } catch { antre ??= p; akun.kabar = "tertunda"; timer = window.setTimeout(() => void kirimSekarang(), 20_000); return false; } finally { jalan = null; }
  })());
}
saatDisimpan((p) => {
  if (!akun.pemain || baca(KUNCI_PEMILIK) !== akun.pemain.id || akun.kabar === "lain") return;
  antre = { ...p, ditemukan: [...p.ditemukan], bangkai: [...p.bangkai], ekspedisi: { ...p.ekspedisi } }; if (akun.kabar !== "tertunda") { clearTimeout(timer); timer = window.setTimeout(() => void kirimSekarang(), 1500); }
});
addEventListener("online", () => void kirimSekarang());
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") void kirimSekarang(); });

/** Tandai permainan baru ini memang sengaja menggantikan yang ada di akun. */
export const mulaiDariAwal = (p: Progres) => { if (akun.pemain) tulis(KUNCI_GANTI, p.id); };

/** Samakan simpanan perangkat dengan akun. Dipanggil sekali sebelum layar judul. tanya: true kalau anak mau jurnal di perangkat ini ikut digabung. */
export async function selaraskan(tanya: (disini: number, diakun: number) => Promise<boolean>): Promise<Progres | null> {
  await Promise.race([tanyaServer, new Promise((r) => setTimeout(r, 3000))]);
  const sini = muat(), p = akun.pemain; if (!p) return sini;
  const sana = periksa(p.progres), pemilik = baca(KUNCI_PEMILIK); let hasil = sana;
  if (sini && !kosong(sini) && (pemilik === null || pemilik === p.id)) {
    if (!sana || kosong(sana) || baca(KUNCI_GANTI) === sini.id) hasil = sini;
    else if (sana.id === sini.id) hasil = gabung(sana, sini);
    else if (pemilik === null && await tanya(halaman(sini), halaman(sana))) hasil = gabung(sana, sini);
  }
  if (hasil) p.skor = Math.max(p.skor, hitungSkor(hasil)); // langsung benar di layar judul, tanpa menunggu server
  tulis(KUNCI_PEMILIK, p.id); if (hasil) simpan(hasil); else hapusSimpanan();
  return hasil;
}

// ---------- tindakan ----------
export const masuk = () => { location.href = "/api/masuk"; };
export async function gantiNama() { const { status, isi } = await panggil("POST", "nama"); if (status !== 200 || !akun.pemain) throw new Error("gagal"); Object.assign(akun.pemain, isi); }
export async function tampilkan(v: boolean) { const { status, isi } = await panggil("POST", v ? "tampil" : "sembunyi"); if (status !== 200 || !akun.pemain) throw new Error("gagal"); Object.assign(akun.pemain, isi); }
export async function papan(): Promise<{ daftar: BarisPapan[]; jumlah: number }> { await kirimSekarang(); const { status, isi } = await panggil("GET", "peringkat"); if (status !== 200) throw new Error("gagal"); return isi; }
/** Keluar hanya kalau progres sudah aman di server, lalu simpanan perangkat dikosongkan untuk pemain berikutnya. */
export async function keluar() {
  const p = muat(); if (p && akun.kabar !== "lain") { antre = p; if (!(await kirimSekarang())) throw new Error("belum tersimpan"); }
  if ((await panggil("POST", "keluar")).status !== 200) throw new Error("gagal");
  hapusSimpanan(); tulis(KUNCI_PEMILIK, null); tulis(KUNCI_GANTI, null); akun.pemain = null; location.reload();
}
/** Akun dan peringkatnya hilang dari server. Jurnal di perangkat ini tetap ada. */
export async function hapusAkun() {
  if ((await panggil("DELETE", "saya")).status !== 200) throw new Error("gagal");
  tulis(KUNCI_PEMILIK, null); tulis(KUNCI_GANTI, null); akun.pemain = null; location.reload();
}
