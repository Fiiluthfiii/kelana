// Aturan progres dan skor. Dipakai bersama oleh game dan server, jadi jangan menyentuh DOM di sini.
import { BANGKAI, type IdBangkai } from "./bangkai.js";
import { BIOTA, type IdBiota } from "./biota.js";
import { ALUR, type Tahap } from "./cerita.js";
import { BAGIAN, EKSPEDISI, POTONG_PETA, type IdEkspedisi } from "./cerita-ekspedisi.js";

/** bangkai: bangkai kapal dan pesawat yang sudah dicatat. id: tanda satu permainan dari awal. langkah: kemajuan di dalam satu tahap (plastik yang sudah diambil, atau jejak ke berapa). ekspedisi: berapa bagian yang sudah selesai di tiap ekspedisi. jalan: ekspedisi yang sedang dimainkan. */
export interface Progres { id: string; tahap: Tahap; ditemukan: IdBiota[]; bangkai: IdBangkai[]; langkah: number; ekspedisi: Partial<Record<IdEkspedisi, number>>; jalan: IdEkspedisi | null; /** Jumlah panggilan radio yang sudah dijawab. */ radio: number }
export const POIN = { halaman: 10, misi: 25, ekspedisi: 50 };
const ID_BIOTA = BIOTA.map((b) => b.id), ID_BANGKAI = BANGKAI.map((b) => b.id);
/** Jumlah halaman jurnal: biota ditambah bangkai. */
export const halaman = (p: Progres) => p.ditemukan.length + p.bangkai.length;

export const ekspedisiSelesai = (p: Progres) => EKSPEDISI.filter((id) => (p.ekspedisi[id] ?? 0) >= BAGIAN);
/** Tiap ekspedisi memberi satu potong peta, kecuali yang terakhir. */
export const potongPeta = (p: Progres) => Math.min(POTONG_PETA, ekspedisiSelesai(p).filter((id) => id !== "harta").length);
export const terkunci = (p: Progres, id: IdEkspedisi) => id === "harta" && potongPeta(p) < POTONG_PETA && !p.ekspedisi.harta;
/** Hanya ekspedisi yang dikenal, dengan jumlah bagian yang masuk akal. */
const rapikan = (f: (id: IdEkspedisi) => unknown) => { const e: Progres["ekspedisi"] = {}; for (const id of EKSPEDISI) { const n = Number(f(id)); if (Number.isInteger(n) && n > 0) e[id] = Math.min(n, BAGIAN); } return e; };

const angka = (x: unknown) => (Number.isInteger(x) && (x as number) > 0 ? Math.min(x as number, 99999) : 0);
export const kosong = (p: Progres) => p.tahap === "cariBadut" && !halaman(p);
export const hitungSkor = (p: Progres) => halaman(p) * POIN.halaman + ALUR.indexOf(p.tahap) * POIN.misi + ekspedisiSelesai(p).length * POIN.ekspedisi;

/** Periksa progres yang datang dari luar. Biota yang tidak dikenal atau kembar dibuang. */
export function periksa(x: unknown): Progres | null {
  const p = x as Partial<Progres> | null;
  if (!p || typeof p !== "object" || !Array.isArray(p.ditemukan) || typeof p.id !== "string" || !/^[a-z0-9]{8,40}$/.test(p.id) || !ALUR.includes(p.tahap as Tahap)) return null;
  const ada = new Set<unknown>(p.ditemukan), karam = new Set<unknown>(Array.isArray(p.bangkai) ? p.bangkai : []), n = Number(p.langkah), e = p.ekspedisi && typeof p.ekspedisi === "object" ? p.ekspedisi : {};
  return { id: p.id, tahap: p.tahap as Tahap, langkah: Number.isInteger(n) && n >= 0 && n < 32 ? n : 0, ditemukan: ID_BIOTA.filter((id) => ada.has(id)), bangkai: ID_BANGKAI.filter((id) => karam.has(id)), ekspedisi: rapikan((id) => e[id]), jalan: EKSPEDISI.find((id) => id === p.jalan) ?? null, radio: angka(p.radio) };
}

/** Satukan dua progres tanpa ada yang hilang. Hasilnya memakai id milik a, dan ekspedisi yang sedang jalan mengikuti b (yang lebih baru). */
export function gabung(a: Progres, b: Progres): Progres {
  const i = ALUR.indexOf(a.tahap), j = ALUR.indexOf(b.tahap), ada = new Set([...a.ditemukan, ...b.ditemukan]), karam = new Set([...a.bangkai, ...b.bangkai]);
  // Langkah tahap plastik disimpan sebagai bit, tahap lain sebagai angka urut.
  const langkah = i > j ? a.langkah : j > i ? b.langkah : a.tahap === "plastik" ? a.langkah | b.langkah : Math.max(a.langkah, b.langkah);
  return { id: a.id, tahap: i >= j ? a.tahap : b.tahap, langkah, ditemukan: ID_BIOTA.filter((id) => ada.has(id)), bangkai: ID_BANGKAI.filter((id) => karam.has(id)), ekspedisi: rapikan((id) => Math.max(a.ekspedisi[id] ?? 0, b.ekspedisi[id] ?? 0)), jalan: b.jalan, radio: Math.max(a.radio, b.radio) };
}
