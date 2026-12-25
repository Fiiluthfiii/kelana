// Jendela-jendela ekspedisi: pilihan petualangan, papan tersangka, menyusun mangkuk, meniru bisikan, peta Nenek, dan hadiah.
import { gantiHiasan, hiasanDipakai, sebut } from "./armada";
import { BAGIAN, EKSPEDISI, INFO, POTONG_PETA, kataHadiah, type Bukti, type IdBenda, type IdEkspedisi, type InfoEkspedisi } from "./cerita-ekspedisi";
import { ekspedisiSelesai, potongPeta, terkunci, type Progres } from "./skor";
import { bacakan, bunyi } from "./suara";
import { buat, q, type UI } from "./ui";

type Foto = IdBenda | "kamera" | "penyu";
const ISI: Record<IdEkspedisi, { foto: Foto; dapat: string }> = {
  detektif: { foto: "kamera", dapat: "4 halaman jurnal" }, penolong: { foto: "penyu", dapat: "3 halaman jurnal" }, arkeolog: { foto: "koin", dapat: "2 halaman sejarah" },
  malam: { foto: "lentera", dapat: "5 halaman jurnal" }, monster: { foto: "robot", dapat: "sahabat baru" }, gunung: { foto: "gunung", dapat: "3 halaman jurnal" }, harta: { foto: "peti", dapat: "harta rahasia" },
};
/** Pilih ekspedisi. Hasilnya ekspedisi yang dipilih, "henti" kalau mau berhenti dulu, atau null kalau cuma ditutup. */
export async function pilihEkspedisi(ui: UI, p: Progres, kini: IdEkspedisi | null, hias: () => void, radio = false): Promise<IdEkspedisi | "henti" | "radio" | null> {
  let hasil: IdEkspedisi | "henti" | "radio" | null = null; const punya = ekspedisiSelesai(p), foto = (f: Foto) => (f === "penyu" ? ui.potret.penyu : ui.fotoBenda[f]);
  await ui.jendela(`<div class="tirai"><section class="kertas jurnal" role="dialog" aria-label="Pilih ekspedisi"><div class="kepala"><h2>Ekspedisi</h2><button class="tombol tutup">Tutup</button></div><p class="ket">${kini ? "Kemajuanmu tersimpan setiap satu bagian selesai, jadi boleh berganti kapan saja." : "Pilih petualangan yang kamu suka. Misi utama tetap menunggumu."}</p>
    <div class="siaran"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="26" r="4"/><path d="M24 30v13M16 18a11 11 0 0 0 0 16M32 18a11 11 0 0 1 0 16M10 12a19.500 19.500 0 0 0 0 28M38 12a19.500 19.500 0 0 1 0 28"/></svg><div><b>Panggilan Radio</b><small>Misi pendek yang selalu berganti.${p.radio ? ` Sudah ${p.radio} panggilan kamu jawab!` : ""}</small></div><button class="tombol panggil">${radio ? "Ganti panggilan" : "Jawab radio"}</button></div>
    <div class="armada eks">${EKSPEDISI.map((id) => { const i = INFO[id], n = p.ekspedisi[id] ?? 0, selesai = n >= BAGIAN, x = ISI[id], kunci = terkunci(p, id), rahasia = id === "monster" && !selesai; return `<button data-id="${id}" class="${id}${kunci ? " kunci" : ""}" aria-pressed="${id === kini}"${kunci ? ' aria-disabled="true"' : ""}><div class="gambar${rahasia ? " mata" : ""}"><img${rahasia ? ' class="misteri"' : ""} src="${foto(x.foto)}" alt=""></div><em>${i.nama}</em><b>${i.kasus}</b><small>${i.ajakan}</small><div class="langkah" aria-hidden="true">${i.bagian.map((_, k) => `<i class="${k < n ? "isi" : ""}"></i>`).join("")}</div><span>${kunci ? `Butuh ${POTONG_PETA} potong peta` : id === kini ? "Teruskan" : selesai ? "Selesai! Main lagi" : n ? `Lanjut bagian ${n + 1} dari ${BAGIAN}` : `Mulai, ada ${x.dapat}`}</span></button>`; }).join("")}</div>
    ${punya.length ? `<div class="hiasan"><h3>Hiasan kapal</h3><div>${punya.map((id) => `<button data-h="${INFO[id].hadiah}" aria-pressed="${hiasanDipakai(INFO[id].hadiah)}"><img src="${ui.fotoBenda[INFO[id].hadiah]}" alt="">${INFO[id].namaHadiah}<small></small></button>`).join("")}</div></div><p class="ket">Peta Nenek: ${potongPeta(p)} dari ${POTONG_PETA} potong. ${potongPeta(p) < POTONG_PETA ? "Tiap ekspedisi yang selesai memberi satu potong." : "Petanya sudah utuh!"}</p>` : ""}
    ${kini || radio ? `<div class="baris"><button class="tombol kedua henti">Berhenti dulu</button></div>` : ""}</section></div>`, (e, tutup) => {
    q(e, ".tutup").onclick = tutup; e.querySelectorAll<HTMLElement>(".eks button").forEach((b) => (b.onclick = () => { if (b.classList.contains("kunci")) { bunyi.salah(); ui.pesan(`Selesaikan ekspedisi lain dulu. Kamu butuh ${POTONG_PETA - potongPeta(p)} potong peta lagi.`); return; } hasil = b.dataset.id as IdEkspedisi; tutup(); })); q(e, ".panggil").onclick = () => { hasil = "radio"; tutup(); }; if (kini || radio) q(e, ".henti").onclick = () => { hasil = "henti"; tutup(); };
    e.querySelectorAll<HTMLElement>("[data-h]").forEach((b) => { const s = q(b, "small"), tulis = (v: boolean) => { b.setAttribute("aria-pressed", String(v)); s.textContent = v ? "Terpasang" : "Dilepas"; }; tulis(b.getAttribute("aria-pressed") === "true"); b.onclick = () => { b.blur(); bunyi.klik(); tulis(gantiHiasan(b.dataset.h as InfoEkspedisi["hadiah"])); hias(); }; });
  });
  return hasil;
}

/** Papan tersangka: baca satu bukti, lalu coret yang tidak cocok. Berlaku juga untuk mencari nama kapal. */
export function papanCoret<T extends string>(ui: UI, judul: string, calon: { id: T; nama: string; ket: string; foto: string }[], bukti: Bukti<T>[], akhir: string) {
  let ke = 0, salah = 0;
  return ui.jendela(`<div class="tirai"><section class="kertas coret" role="dialog" aria-label="${judul}"><div class="kepala"><h2>${judul}</h2><button class="suara">Bacakan</button></div><p class="info" role="status"></p><div class="pilih">${calon.map((c) => `<button data-id="${c.id}"><div class="gambar"><img src="${c.foto}" alt=""></div>${c.nama}<small>${c.ket}</small></button>`).join("")}</div><div class="baris"></div></section></div>`, (e, tutup) => {
    const info = q(e, ".info"), baris = q(e, ".baris"); let teks = ""; const ucap = (t: string, html = t) => { teks = t; info.innerHTML = html; bacakan(t, 200); };
    const tanya = () => { const b = bukti[ke]; baris.innerHTML = ""; salah = 0; ucap(`${b.bukti} ${b.tanya}`, `<b>Bukti ${ke + 1}.</b> ${b.bukti}<strong>${b.tanya}</strong>`); };
    q(e, ".suara").onclick = () => bacakan(teks); tanya();
    e.querySelectorAll<HTMLButtonElement>(".pilih button").forEach((b) => (b.onclick = () => {
      if (baris.children.length || b.disabled) return; const x = bukti[ke];
      if (b.dataset.id !== x.coret) { bunyi.salah(); b.classList.remove("salah"); void b.offsetWidth; b.classList.add("salah"); info.innerHTML = `Belum tepat. Baca tulisan kecil di bawah tiap gambar, ya.<strong>${x.tanya}</strong>`; if (++salah >= 2) e.querySelector(`[data-id="${x.coret}"]`)!.classList.add("sorot"); return; }
      b.classList.remove("sorot", "salah"); b.classList.add("tercoret"); b.disabled = true; bunyi.potong(); ke++; const habis = ke === bukti.length;
      if (habis) { e.querySelector(".pilih button:not(.tercoret)")!.classList.add("terpilih"); bunyi.temu(); ucap(x.benar, `${x.benar}<strong>${akhir}</strong>`); } else ucap(x.benar);
      const t = buat(`<button class="tombol">${habis ? "Selesai" : "Bukti berikutnya"}</button>`, baris); t.onclick = habis ? tutup : tanya;
    }));
  }, false);
}

/** Mangkuk dari atas, dengan bunga teratai yang punya tangkai supaya jelas mana atas dan bawah. */
const MANGKUK = (() => {
  const kelopak = (a: number, r: number, l: number, w: string) => `<path transform="translate(150 158) rotate(${a})" d="M0 0C${-l} ${-r * 0.45} ${-l * 0.8} ${-r * 0.8} 0 ${-r}C${l * 0.8} ${-r * 0.8} ${l} ${-r * 0.45} 0 0z" fill="${w}" stroke="#4f8263" stroke-width="3.500"/>`;
  return `<circle cx="150" cy="150" r="143" fill="#8fbf97"/><circle cx="150" cy="150" r="143" fill="none" stroke="#5c8f6b" stroke-width="6"/><circle cx="150" cy="150" r="118" fill="#b7dcb4"/><circle cx="150" cy="150" r="106" fill="none" stroke="#7fb08a" stroke-width="3"/>
  ${Array.from({ length: 24 }, (_, i) => `<path transform="rotate(${i * 15} 150 150)" d="M142 20q8-9 16 0-8 9-16 0z" fill="#5f9672"/>`).join("")}
  <path d="M150 158C146 196 158 216 146 252" fill="none" stroke="#4f8263" stroke-width="8" stroke-linecap="round"/><path d="M150 214c-22-20-54-16-66 4 22 14 48 14 66-4z" fill="#79b184" stroke="#4f8263" stroke-width="3.500"/><path d="M152 206c18-24 46-26 62-10-14 20-40 24-62 10z" fill="#79b184" stroke="#4f8263" stroke-width="3.500"/>
  ${kelopak(-74, 84, 24, "#e3f3da")}${kelopak(74, 84, 24, "#e3f3da")}${kelopak(-40, 100, 27, "#eef9e6")}${kelopak(40, 100, 27, "#eef9e6")}${kelopak(0, 110, 30, "#fbfff4")}`;
})();
/** Susun pecahan mangkuk: ketuk untuk memutar. Pecahan yang sudah pas terkunci sendiri. */
export function susunMangkuk(ui: UI, petunjuk: string) {
  const putar = [1, 2, 3, 2, 1, 3, 3, 1, 2]; let sisa = 9;
  return ui.jendela(`<div class="tirai"><section class="kertas susun" role="dialog" aria-label="Menyusun mangkuk"><div><h2>Mangkuk yang Pecah</h2><p class="info" role="status">${petunjuk}</p><p class="hitung">Pecahan terpasang: <b>0</b> dari 9</p><div class="baris"></div></div><div class="mangkuk pilih">${putar.map((k, i) => `<button data-i="${i}" aria-label="Pecahan ${i + 1}"><svg viewBox="${(i % 3) * 100} ${Math.floor(i / 3) * 100} 100 100" style="transform:rotate(${k * 90}deg)">${MANGKUK}</svg></button>`).join("")}</div></section></div>`, (e, tutup) => {
    bacakan(petunjuk, 200);
    e.querySelectorAll<HTMLElement>(".mangkuk button").forEach((b, i) => (b.onclick = () => {
      if (b.classList.contains("pas")) return; putar[i]++; (b.firstElementChild as SVGElement).style.transform = `rotate(${putar[i] * 90}deg)`; if (putar[i] % 4) { bunyi.klik(); return; }
      b.classList.add("pas"); sisa--; bunyi.lampu(); q(e, ".hitung b").textContent = String(9 - sisa); if (sisa) return;
      q(e, ".mangkuk").classList.add("utuh"); q(e, ".info").textContent = "Semua pecahannya menyambung!"; bunyi.temu(); const t = buat(`<button class="tombol">Selesai</button>`, q(e, ".baris")); t.onclick = tutup;
    }));
  }, false);
}

/** Meniru bisikan anak paus: 2, 3, lalu 4 nada. Salah berarti dengar lagi, tidak ada hukuman. */
export function tiruBisikan(ui: UI, foto: string, lampu = false) {
  const LAGU = lampu ? [[0, 1], [1, 2, 0], [2, 0, 1, 1]] : [[2, 0], [0, 1, 2], [2, 1, 0, 2]], NAMA = lampu ? ["Biru", "Hijau", "Merah"] : ["Rendah", "Sedang", "Tinggi"], T = lampu ? { judul: "Tiru lampunya", alt: "Dua mata menyala", mulai: "Perhatikan urutan lampunya dulu...", lagi: "Perhatikan lagi...", salah: "Hampir! Perhatikan sekali lagi, ya.", jawab: "Dia membalas! Perhatikan yang ini.", dekat: "Dia makin dekat! Satu kali lagi.", tombol: "Lihat lagi" } : { judul: "Tiru bisikannya", alt: "Anak paus bungkuk", mulai: "Dengarkan bisikannya dulu...", lagi: "Dengarkan lagi...", salah: "Hampir! Dengarkan sekali lagi, ya.", jawab: "Dia menjawab! Dengar yang ini.", dekat: "Dia makin dekat! Satu kali lagi.", tombol: "Dengar lagi" }, bunyikan = (i: number) => (lampu ? bunyi.kode(i) : bunyi.bisik(i)); let babak = 0, ke = 0, putar = 0;
  return ui.jendela(`<div class="tirai"><section class="kertas bisikan${lampu ? " lampu" : ""}" role="dialog" aria-label="${T.judul}"><div class="gambar"><img src="${foto}" alt="${T.alt}"></div><div><h2>${T.judul}</h2><p class="info" role="status"></p><div class="langkah" aria-hidden="true"><i></i><i></i><i></i></div><div class="nada pilih">${NAMA.map((n, i) => `<button data-i="${i}">${lampu ? `<i class="bohlam"></i>${n}</button>` : `<svg viewBox="0 0 80 40" aria-hidden="true"><path d="${["M4 20Q22-8 40 20T76 20", "M4 20Q13-6 22 20T40 20 58 20 76 20", "M4 20Q8.500-2 13 20T22 20 31 20 40 20 49 20 58 20 67 20 76 20"][i]}"/></svg>${n}</button>`}`).join("")}</div><div class="baris"><button class="tombol kedua lagi">${T.tombol}</button></div></div></section></div>`, (e, tutup) => {
    const info = q(e, ".info"), tb = [...e.querySelectorAll<HTMLElement>(".nada button")], lagi = q(e, ".lagi"), nyala = (i: number, lama = 420) => { tb[i].classList.add("bunyi"); setTimeout(() => tb[i].classList.remove("bunyi"), lama); };
    const main = (awal: string) => { ke = 0; const giliran = ++putar; info.textContent = awal; e.classList.add("dengar"); LAGU[babak].forEach((n, i) => setTimeout(() => { if (!e.isConnected || giliran !== putar) return; bunyikan(n); nyala(n, 520); }, 900 + i * 780)); setTimeout(() => { if (!e.isConnected || giliran !== putar) return; e.classList.remove("dengar"); info.textContent = "Sekarang giliranmu. Tekan urutan yang sama!"; }, 900 + LAGU[babak].length * 780); };
    const jalan = () => e.classList.contains("dengar"); lagi.onclick = () => { if (!jalan()) main(T.lagi); };
    tb.forEach((b, i) => (b.onclick = () => {
      if (jalan() || babak >= LAGU.length) return; bunyikan(i); nyala(i); if (LAGU[babak][ke] !== i) { b.classList.remove("salah"); void b.offsetWidth; b.classList.add("salah"); main(T.salah); return; }
      if (++ke < LAGU[babak].length) return; e.querySelectorAll(".langkah i")[babak].classList.add("isi"); babak++; if (babak < LAGU.length) { main(babak === 1 ? T.jawab : T.dekat); return; }
      putar++; info.textContent = "Dia percaya kepadamu!"; bunyi.temu(); lagi.remove(); const t = buat(`<button class="tombol">Selesai</button>`, q(e, ".baris")); t.onclick = tutup;
    }));
    main(T.mulai);
  }, false);
}

/** Kartu benda yang ditemukan. */
export function kartuTemuan(ui: UI, benda: IdBenda, nama: string, teks: string, ke: string) {
  return ui.jendela(`<div class="tirai"><section class="kertas skill temuan" role="dialog" aria-label="${nama}"><p class="cap">${ke}</p><div class="gambar"><img src="${ui.fotoBenda[benda]}" alt=""></div><h2>${nama}</h2><p class="fakta">${teks}</p><div class="baris"><button class="tombol">Catat</button></div></section></div>`, (e, tutup) => { q(e, ".tombol").onclick = tutup; bacakan(`${nama}. ${teks}`, 350); });
}

// Peta Nenek dirobek jadi empat. Tepi robekannya sama untuk potongan yang bertetangga.
const TEGAK = "200 0,192 22,207 44,194 66,209 88,197 112,205 140", TEGAK2 = "205 140,193 164,208 186,196 210,206 236,195 258,201 280", KIRI = "205 140,176 133,148 147,118 134,88 146,56 135,28 146,0 138", KANAN = "205 140,232 148,262 134,292 147,322 134,352 146,378 135,400 142", balik = (s: string) => s.split(",").reverse().join(",");
const POTONG = [`0 0,${TEGAK},${KIRI}`, `0 280,${balik(KIRI)},${TEGAK2}`, `400 0,${balik(KANAN)},${balik(TEGAK)}`, `400 280,${balik(KANAN)},${TEGAK2}`];
const GAMBAR_PETA = `<rect width="400" height="280" fill="#ecd9a8"/><g fill="none" stroke="#c9ad6e" stroke-width="1.500"><path d="M0 70H400M0 140H400M0 210H400M80 0V280M160 0V280M240 0V280M320 0V280" stroke-dasharray="3 6"/><path d="M20 250q16-10 32 0t32 0M250 40q16-10 32 0t32 0M130 220q14-9 28 0t28 0"/></g>
  <g fill="#a9bf78" stroke="#6b5a2e" stroke-width="3"><path d="M28 42c20-22 58-20 72-2s2 40-20 48-62-2-52-46z"/><path d="M296 74c14-16 52-12 60 6s-12 34-34 32-38-22-26-38z"/><path d="M40 196c12-14 46-10 54 6s-10 28-30 26-34-18-24-32z"/></g>
  <path d="M84 72C130 92 116 150 92 178S130 246 172 206 226 104 278 92" fill="none" stroke="#c13a28" stroke-width="6" stroke-dasharray="13 10" stroke-linecap="round"/><path d="M330 112C352 142 340 176 322 200" fill="none" stroke="#c13a28" stroke-width="6" stroke-dasharray="13 10" stroke-linecap="round"/>
  <g transform="translate(258 38)" fill="#6b5a2e"><path d="M0-24 6 0 0 24-6 0z"/><path d="M-24 0 0-6 24 0 0 6z" opacity=".6"/></g><path d="M302 208l28 28m0-28-28 28" stroke="#c13a28" stroke-width="9" stroke-linecap="round"/>`;
/** Satu potong peta baru melayang ke tempatnya, sambil Nenek bercerita. */
export function potonganPeta(ui: UI, n: number, naskah: string[]) {
  const a = POTONG.map((d, i) => { const p = `M${d.replaceAll(",", "L")}Z`; return i < n ? `<g class="${i === n - 1 ? "baru" : ""}"><clipPath id="robek${i}"><path d="${p}"/></clipPath><g clip-path="url(#robek${i})">${GAMBAR_PETA}</g><path d="${p}" fill="none" stroke="#8a6f38" stroke-width="2.500"/></g>` : `<path d="${p}" class="kosong"/><text x="${i % 3 ? (i === 1 ? 100 : 302) : 302}" y="${i === 1 || i === 3 ? 222 : 86}">?</text>`; }).join("");
  return ui.jendela(`<div class="tirai lembar-peta"><section role="img" aria-label="Peta Nenek, ${n} dari 4 potong"><p>Peta Nenek: ${n} dari 4 potong</p><svg viewBox="-8 -8 416 296">${a}</svg></section></div>`, (_, tutup) => { void ui.dialog(naskah).then(tutup); }, false);
}

export function kartuHadiah(ui: UI, i: InfoEkspedisi, ulang: boolean) {
  return ui.jendela(`<div class="tirai"><section class="kertas skill hadiah" role="dialog" aria-label="${i.namaHadiah}"><p class="cap">${ulang ? "Selesai lagi!" : "Ekspedisi selesai!"}</p><div class="gambar"><img src="${ui.fotoBenda[i.hadiah]}" alt=""></div><h2>${i.namaHadiah}</h2><p class="fakta">${ulang ? `${i.kasus} sudah kamu pecahkan sekali lagi. Hebat!` : i.ketHadiah}</p><div class="baris"><button class="tombol">${ulang ? "Lanjut menyelam" : "Lihat kapalku"}</button></div></section></div>`, (e, tutup) => { q(e, ".tombol").onclick = tutup; if (!ulang) bacakan(sebut(kataHadiah(i)), 450); });
}

/** Album foto: tiap foto muncul bergantian. */
export function album(ui: UI, foto: { id: string; nama: string }[]) {
  return ui.jendela(`<div class="tirai"><section class="kertas album" role="dialog" aria-label="Album foto malam"><h2>Album Laut Malam</h2><div class="foto">${foto.map((f, i) => `<figure style="--i:${i}"><img src="${f.id}" alt=""><figcaption>${f.nama}</figcaption></figure>`).join("")}</div><div class="baris"><button class="tombol">Kirim ke pameran</button></div></section></div>`, (e, tutup) => { q(e, ".tombol").onclick = tutup; foto.forEach((_, i) => setTimeout(() => { if (e.isConnected) bunyi.jepret(); }, 350 + i * 420)); });
}

/** Kabel listrik: 0 lurus, 1 belok. benar = putaran yang menyambung (seperempat putaran). */
const KABEL = [[0, 0, 0], [1, 1, 0], [5, 1, 2], [6, 0, 0], [7, 1, 0], [11, 1, 2]] as const;
export function sambungKabel(ui: UI, petunjuk: string) {
  const awal = [1, 3, 1, 1, 2, 3], putar = KABEL.map(([, , b], i) => b + awal[i]), pas = (i: number) => (putar[i] - KABEL[i][2]) % (KABEL[i][1] ? 4 : 2) === 0;
  return ui.jendela(`<div class="tirai"><section class="kertas susun kabel" role="dialog" aria-label="Menyambung kabel"><div><h2>Selamatkan Kiko</h2><p class="info" role="status">${petunjuk}</p><div class="langkah" aria-hidden="true">${KABEL.map(() => "<i></i>").join("")}</div><div class="baris"></div></div><div class="papan-kabel"><b class="aki" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M23 4 9 23h9l-3 13 16-20h-10z"/></svg></b><div class="pilih">${Array.from({ length: 12 }, (_, i) => { const k = KABEL.findIndex((x) => x[0] === i); return k < 0 ? "<span></span>" : `<button data-k="${k}" aria-label="Kabel ${k + 1}"><svg viewBox="0 0 100 100" style="transform:rotate(${putar[k] * 90}deg)"><path d="${KABEL[k][1] ? "M0 50H30Q50 50 50 70V100" : "M0 50H100"}"/></svg></button>`; }).join("")}</div><img src="${ui.fotoBenda.robot}" alt="Kiko"></div></section></div>`, (e, tutup) => {
    bacakan(petunjuk, 200); const tb = [...e.querySelectorAll<HTMLElement>("[data-k]")], langkah = e.querySelectorAll(".langkah i"); let habis = false;
    const alir = () => { let n = 0; while (n < KABEL.length && pas(n)) n++; tb.forEach((b, i) => b.classList.toggle("alir", i < n)); langkah.forEach((x, i) => x.classList.toggle("isi", i < n)); return n; }; let lama = alir();
    tb.forEach((b, i) => (b.onclick = () => { if (habis) return; putar[i]++; (b.firstElementChild as SVGElement).style.transform = `rotate(${putar[i] * 90}deg)`; const n = alir(); if (n > lama) bunyi.lampu(); else bunyi.klik(); lama = n; if (n < KABEL.length) return; habis = true; q(e, ".kabel").classList.add("nyala"); q(e, ".info").textContent = "Listriknya mengalir!"; bunyi.temu(); const t = buat(`<button class="tombol">Nyalakan Kiko</button>`, q(e, ".baris")); t.onclick = tutup; }));
  }, false);
}

const SIMBOL: Record<string, string> = {
  Bintang: `<path d="M50 8 62 38 94 40 69 60 78 92 50 74 22 92 31 60 6 40 38 38z"/>`, Penyu: `<ellipse cx="50" cy="54" rx="26" ry="31"/><circle cx="50" cy="14" r="11"/><ellipse cx="17" cy="38" rx="13" ry="8" transform="rotate(35 17 38)"/><ellipse cx="83" cy="38" rx="13" ry="8" transform="rotate(-35 83 38)"/><ellipse cx="22" cy="80" rx="11" ry="7" transform="rotate(-35 22 80)"/><ellipse cx="78" cy="80" rx="11" ry="7" transform="rotate(35 78 80)"/>`,
  Bulan: `<path d="M62 8A43 43 0 1 0 92 70 36 36 0 0 1 62 8z"/>`, Ikan: `<path d="M8 50Q34 16 70 46L94 26V74L70 54Q34 84 8 50z"/>`, Kerang: `<path d="M50 88 10 44Q12 12 50 12T90 44z"/>`, Jangkar: `<path d="M45 8h10v14h12v10H55v42q18-3 24-18l-9 2 14-20 10 22-8-2Q78 90 50 92 22 90 14 58l-8 2 10-22 14 20-9-2q6 15 24 18V32H33V22h12z"/>`,
};
/** Pintu rahasia: tekan tiga gambar sesuai urutan. */
export function kunciSimbol(ui: UI, petunjuk: string) {
  const BENAR = ["Bintang", "Penyu", "Bulan"], urut = ["Ikan", "Bulan", "Kerang", "Bintang", "Jangkar", "Penyu"]; let ke = 0, salah = 0;
  return ui.jendela(`<div class="tirai"><section class="kertas simbol" role="dialog" aria-label="Pintu rahasia"><h2>Pintu Rahasia</h2><p class="info" role="status">${petunjuk}</p><div class="lubang" aria-hidden="true"><i></i><i></i><i></i></div><div class="pilih">${urut.map((n) => `<button data-s="${n}"><svg viewBox="0 0 100 100" aria-hidden="true">${SIMBOL[n]}</svg>${n}</button>`).join("")}</div><div class="baris"></div></section></div>`, (e, tutup) => {
    bacakan(petunjuk, 200); const lubang = [...e.querySelectorAll(".lubang i")]; e.querySelectorAll<HTMLElement>("[data-s]").forEach((b) => (b.onclick = () => {
      if (ke >= 3) return; if (b.dataset.s !== BENAR[ke]) { bunyi.salah(); b.classList.remove("salah"); void b.offsetWidth; b.classList.add("salah"); ke = 0; lubang.forEach((x) => (x.innerHTML = "")); q(e, ".info").textContent = "Belum tepat. Coba lagi dari tanda pertama, ya."; if (++salah >= 2) q(e, `[data-s="${BENAR[0]}"]`).classList.add("sorot"); return; }
      e.querySelectorAll(".sorot").forEach((x) => x.classList.remove("sorot")); lubang[ke].innerHTML = `<svg viewBox="0 0 100 100">${SIMBOL[BENAR[ke]]}</svg>`; bunyi.kode(ke); ke++; if (salah >= 2 && ke < 3) q(e, `[data-s="${BENAR[ke]}"]`).classList.add("sorot"); if (ke < 3) return;
      q(e, ".info").textContent = "Klik! Kuncinya berputar."; bunyi.besi(); bunyi.temu(); const t = buat(`<button class="tombol">Buka pintunya</button>`, q(e, ".baris")); t.onclick = tutup;
    }));
  }, false);
}

/** Selesai satu panggilan radio. Hasilnya true kalau mau langsung lanjut. */
export async function kartuRadio(ui: UI, judul: string, teks: string, n: number) {
  let lagi = false; const isi = n % 5 || 5; await ui.jendela(`<div class="tirai"><section class="kertas skill radio-beres" role="dialog" aria-label="Panggilan selesai"><p class="cap">${judul}: selesai!</p><h2>${n} panggilan terjawab</h2><div class="langkah" aria-label="${isi} dari 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= isi ? "isi" : ""}"></i>`).join("")}</div><p class="fakta">${teks}</p><div class="baris"><button class="tombol kedua udah">Selesai dulu</button><button class="tombol lanjut">Panggilan berikutnya</button></div></section></div>`, (e, tutup) => { q(e, ".lanjut").onclick = () => { lagi = true; tutup(); }; q(e, ".udah").onclick = tutup; bacakan(teks, 350); }, false); return lagi;
}
