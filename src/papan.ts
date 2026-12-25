// Tampilan akun dan papan peringkat. Datanya dari akun.ts.
import { akun, gantiNama, hapusAkun, keluar, masuk, papan, tampilkan } from "./akun";
import { BIOTA } from "./biota";
import { POIN } from "./skor";
import type { UI } from "./ui";

const G = `<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24s.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
/** Google menolak login dari alamat http biasa, kecuali localhost. */
const bisaMasuk = location.protocol === "https:" || location.hostname === "localhost";
const angka = (n: number) => n.toLocaleString("id-ID"), q = <T extends HTMLElement = HTMLElement>(e: ParentNode, s: string) => e.querySelector<T>(s)!;

/** Pojok kanan atas layar judul. */
export function pojokAkun(ui: UI, judul: HTMLElement) {
  if (!akun.siap) return;
  const e = document.createElement("div"); e.className = "pojok"; judul.append(e);
  const isi = () => {
    const p = akun.pemain;
    e.innerHTML = `<div>${p ? `<button class="saya"><img alt=""><span><b></b><small></small></span></button>` : bisaMasuk ? `<button class="google">${G}Masuk dengan Google</button>` : ""}<button class="tombol kedua b-papan">Peringkat</button></div><p role="status"></p>`;
    q(e, ".b-papan").onclick = () => { if (!ui.terbuka) void bukaPapan(ui); };
    if (p) { q<HTMLImageElement>(e, "img").src = ui.potret[p.hewan]; q(e, "b").textContent = p.nama; q(e, "small").textContent = `${angka(p.skor)} poin`; q(e, ".saya").onclick = () => { if (!ui.terbuka) void bukaAkun(ui).then(isi); }; }
    else if (bisaMasuk) q(e, ".google").onclick = (x) => { const b = x.currentTarget as HTMLButtonElement; b.disabled = true; b.lastChild!.textContent = "Membuka Google..."; masuk(); };
    q(e, "p").textContent = akun.hasilMasuk === "gagal" ? "Belum berhasil masuk. Coba lagi, ya." : akun.kabar === "tertunda" ? "Progres belum tersimpan ke akun. Akan dicoba lagi." : p ? "" : bisaMasuk ? "Supaya jurnalmu bisa dibuka di perangkat lain." : "";
  };
  isi();
}

/** Tombol yang bekerja sebentar di server. Kalau gagal, beri tahu dan boleh dicoba lagi. */
function kerja(b: HTMLButtonElement, ket: HTMLElement, f: () => Promise<void>, gagal = "Belum berhasil. Periksa internetmu, lalu coba lagi.") {
  b.onclick = async () => { if (b.disabled) return; b.blur(); b.disabled = true; ket.textContent = ""; try { await f(); } catch { ket.textContent = gagal; } finally { b.disabled = false; } };
}

function bukaAkun(ui: UI) {
  return ui.jendela(`<div class="tirai"><section class="kertas akun" role="dialog" aria-label="Akunku"><div class="kepala"><h2>Akunku</h2><button class="tombol tutup">Tutup</button></div>
    <div class="profil"><img alt=""><div><b></b><p></p><button class="acak">Ganti nama</button></div></div>
    <label class="saklar"><input type="checkbox"><span>Tampilkan aku di papan peringkat</span></label>
    <p class="ket">Yang tersimpan hanya jurnal, skor, dan nama panggilan ini. Nama asli, email, dan fotomu tidak diambil. <a href="privasi.html" target="_blank" rel="noopener">Baca selengkapnya</a></p>
    <p class="kabar" role="status"></p><div class="baris"><button class="tombol kedua keluar">Keluar</button><button class="hapus">Hapus akun</button></div></section></div>`, (e, tutup) => {
    const kabar = q(e, ".kabar"), cek = q<HTMLInputElement>(e, "input"), segar = () => {
      const p = akun.pemain; if (!p) return; q<HTMLImageElement>(e, ".profil img").src = ui.potret[p.hewan]; q(e, ".profil b").textContent = p.nama; cek.checked = p.tampil;
      q(e, ".profil p").textContent = `${angka(p.skor)} poin${p.peringkat ? `, peringkat ${angka(p.peringkat)}` : ""}`;
    };
    segar(); q(e, ".tutup").onclick = tutup;
    kerja(q(e, ".acak"), kabar, async () => { await gantiNama(); segar(); });
    cek.onchange = async () => { cek.disabled = true; kabar.textContent = ""; try { await tampilkan(cek.checked); } catch { kabar.textContent = "Belum berhasil. Periksa internetmu, lalu coba lagi."; } finally { cek.disabled = false; segar(); } };
    kerja(q(e, ".keluar"), kabar, keluar, "Jurnalmu belum tersimpan ke akun. Periksa internetmu dulu, lalu coba keluar lagi.");
    q(e, ".hapus").onclick = async () => { if (await yakin(ui, "Hapus akun?", "Nama dan skormu akan hilang dari papan peringkat, dan ini tidak bisa dibatalkan. Jurnal di perangkat ini tetap ada.", "Ya, hapus", "Tidak jadi")) try { await hapusAkun(); } catch { kabar.textContent = "Belum berhasil. Periksa internetmu, lalu coba lagi."; } };
  });
}

/** Pertanyaan dua pilihan. Menutup jendela sama dengan memilih tidak. */
export async function yakin(ui: UI, judul: string, isi: string, ya: string, tidak: string) {
  let jawab = false;
  await ui.jendela(`<div class="tirai"><section class="kertas tanya" role="alertdialog" aria-label="${judul}"><h2>${judul}</h2><p>${isi}</p><div class="baris"><button class="tombol ya">${ya}</button><button class="tombol kedua tidak">${tidak}</button></div></section></div>`, (e, tutup) => { q(e, ".ya").onclick = () => { jawab = true; tutup(); }; q(e, ".tidak").onclick = tutup; });
  return jawab;
}

export function bukaPapan(ui: UI) {
  return ui.jendela(`<div class="tirai"><section class="kertas papan" role="dialog" aria-label="Papan peringkat"><div class="kepala"><h2>Papan Peringkat</h2><button class="tombol tutup">Tutup</button></div>
    <p class="ket">Halaman jurnal ${POIN.halaman} poin, misi selesai ${POIN.misi} poin, ekspedisi selesai ${POIN.ekspedisi} poin. Kalau poinnya sama, yang lebih dulu sampai ada di atas.</p><p class="aku" hidden></p><ol></ol><p class="kabar" role="status">Mengambil peringkat...</p></section></div>`, (e, tutup) => {
    q(e, ".tutup").onclick = tutup; const kabar = q(e, ".kabar"), ol = q(e, "ol");
    papan().then(({ daftar, jumlah }) => {
      if (!e.isConnected) return; const p = akun.pemain, aku = q(e, ".aku");
      kabar.textContent = daftar.length ? (jumlah > daftar.length ? `${daftar.length} teratas dari ${angka(jumlah)} penjelajah` : "") : "Belum ada penjelajah di sini. Jadilah yang pertama!";
      aku.hidden = false; aku.textContent = !p ? "Masuk dari layar judul supaya namamu ikut tampil di sini." : !p.tampil ? "Namamu sedang disembunyikan dari papan ini." : p.peringkat ? `Kamu di peringkat ${angka(p.peringkat)} dengan ${angka(p.skor)} poin.` : "Catat satu biota untuk mulai mengumpulkan poin.";
      daftar.forEach((b, i) => {
        const li = document.createElement("li"); if (p?.nama === b.nama) li.className = "saya";
        li.innerHTML = `<i></i><img alt=""><span><b></b><small></small></span><strong></strong>`; q(li, "i").textContent = String(i + 1);
        if (BIOTA.some((x) => x.id === b.hewan)) q<HTMLImageElement>(li, "img").src = ui.potret[b.hewan];
        q(li, "b").textContent = b.nama; q(li, "small").textContent = `${b.halaman} halaman jurnal`; q(li, "strong").textContent = angka(b.skor); ol.append(li);
      });
    }).catch(() => { kabar.textContent = "Papan peringkat belum bisa dibuka. Periksa internetmu, lalu coba lagi."; });
  });
}
