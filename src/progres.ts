// Simpanan di perangkat. Kalau anak sudah masuk akun, akun.ts ikut mengirimnya ke server.
import { BIOTA, type IdBiota } from "./biota";
import { ALUR, SKILL, type IdSkill, type Tahap } from "./cerita";
import { periksa, type Progres } from "./skor";
export type { Progres } from "./skor";

const KUNCI = "selam-progres-v3", KUNCI_V2 = "selam-progres-v2", KUNCI_V1 = "selam-progres-v1";
/** Nomor tahap di versi lama → tahap sekarang. Yang sudah tamat lanjut ke bab baru. */
const DARI_V2: Tahap[] = ["cariBadut", "antarBadut", "plastik", "keSenja", "polaLentera", "polaKapak", "polaVampir", "kapalTua", "jejak", "jejak", "cerobong"];
const DARI_V1: Tahap[] = ["cariBadut", "antarBadut", "keSenja", "polaLentera", "polaKapak", "polaVampir", "jejak", "jejak", "cerobong"];

// crypto.randomUUID tidak ada di alamat http biasa (misalnya saat dicoba dari HP lewat Wi-Fi), getRandomValues ada.
const idBaru = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (x) => x.toString(16).padStart(2, "0")).join("");
export const progresBaru = (): Progres => ({ id: idBaru(), tahap: "cariBadut", ditemukan: [], bangkai: [], langkah: 0, ekspedisi: {}, jalan: null, radio: 0 });

export function muat(): Progres | null {
  try {
    const v3 = localStorage.getItem(KUNCI), v2 = localStorage.getItem(KUNCI_V2), p = JSON.parse(v3 ?? v2 ?? localStorage.getItem(KUNCI_V1) ?? "null");
    if (!p || !Array.isArray(p.ditemukan)) return null;
    const tahap: Tahap | undefined = v3 ? p.tahap : (v2 ? DARI_V2 : DARI_V1)[p.tahap];
    if (!tahap || !ALUR.includes(tahap)) return null;
    // langkah versi lama hanya masih berarti untuk plastik.
    const hasil = { id: typeof p.id === "string" ? p.id : idBaru(), tahap, langkah: v3 || (v2 && tahap === "plastik") ? Number(p.langkah) || 0 : 0, ditemukan: BIOTA.map((b) => b.id).filter((id: IdBiota) => p.ditemukan.includes(id)), bangkai: p.bangkai, ekspedisi: p.ekspedisi, jalan: p.jalan, radio: p.radio };
    return periksa(hasil) ?? periksa({ ...hasil, id: idBaru() });
  } catch { return null; }
}

let pendengar: ((p: Progres) => void) | null = null;
/** f dipanggil setiap kali progres disimpan. */
export const saatDisimpan = (f: (p: Progres) => void) => { pendengar = f; };
export function simpan(p: Progres) {
  try { localStorage.setItem(KUNCI, JSON.stringify(p)); } catch { /* mode privat: main tanpa simpanan */ }
  pendengar?.(p);
}
export function hapusSimpanan() { try { for (const k of [KUNCI, KUNCI_V2, KUNCI_V1]) localStorage.removeItem(k); } catch { /* mode privat */ } }

export const sudahLewat = (p: Progres, t: Tahap) => ALUR.indexOf(p.tahap) > ALUR.indexOf(t);
/** Kemampuan dihitung dari progres, jadi tidak perlu disimpan sendiri. */
export function punyaSkill(p: Progres, id: IdSkill) {
  const s = SKILL.find((x) => x.id === id)!;
  return s.tahap ? sudahLewat(p, s.tahap) : p.ditemukan.length >= s.halaman!;
}
