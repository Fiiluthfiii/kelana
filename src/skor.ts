// Aturan progres dan skor. Dipakai bersama oleh game dan server, jadi jangan menyentuh DOM di sini.
import { BIOTA, type IdBiota } from "./biota.js";
import { ALUR, type Tahap } from "./cerita.js";

/** id: tanda satu permainan dari awal. langkah: kemajuan di dalam satu tahap (plastik yang sudah diambil, atau jejak ke berapa). */
export interface Progres { id: string; tahap: Tahap; ditemukan: IdBiota[]; langkah: number }
export const POIN = { halaman: 10, misi: 25 };
const ID_BIOTA = BIOTA.map((b) => b.id);

export const kosong = (p: Progres) => p.tahap === "cariBadut" && !p.ditemukan.length;
export const hitungSkor = (p: Progres) => p.ditemukan.length * POIN.halaman + ALUR.indexOf(p.tahap) * POIN.misi;

/** Periksa progres yang datang dari luar. Biota yang tidak dikenal atau kembar dibuang. */
export function periksa(x: unknown): Progres | null {
  const p = x as Partial<Progres> | null;
  if (!p || typeof p !== "object" || !Array.isArray(p.ditemukan) || typeof p.id !== "string" || !/^[a-z0-9]{8,40}$/.test(p.id) || !ALUR.includes(p.tahap as Tahap)) return null;
  const ada = new Set<unknown>(p.ditemukan), n = Number(p.langkah);
  return { id: p.id, tahap: p.tahap as Tahap, langkah: Number.isInteger(n) && n >= 0 && n < 32 ? n : 0, ditemukan: ID_BIOTA.filter((id) => ada.has(id)) };
}

/** Satukan dua progres tanpa ada yang hilang. Hasilnya memakai id milik a. */
export function gabung(a: Progres, b: Progres): Progres {
  const i = ALUR.indexOf(a.tahap), j = ALUR.indexOf(b.tahap), ada = new Set([...a.ditemukan, ...b.ditemukan]);
  // Langkah tahap plastik disimpan sebagai bit, tahap lain sebagai angka urut.
  const langkah = i > j ? a.langkah : j > i ? b.langkah : a.tahap === "plastik" ? a.langkah | b.langkah : Math.max(a.langkah, b.langkah);
  return { id: a.id, tahap: i >= j ? a.tahap : b.tahap, langkah, ditemukan: ID_BIOTA.filter((id) => ada.has(id)) };
}
