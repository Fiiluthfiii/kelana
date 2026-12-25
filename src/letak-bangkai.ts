// Letak bangkai di dunia game, wilayah lautnya, dan bentuk pasir di bawahnya. Letak ini bukan peta sungguhan; yang mengikuti catatan hanya kedalamannya.
import type { IdBangkai } from "./bangkai";
import { dariMeter } from "./kedalaman";

/** x, z = tengah bangkai; meter = kedalaman dasarnya menurut catatan; y = pasir di bawahnya, dihitung dari meter; arah = hadap haluan; P, L = panjang dan lebar yang terpakai. */
export interface Letak { id: IdBangkai; x: number; z: number; meter: number; y: number; arah: number; P: number; L: number }
const B = (id: IdBangkai, x: number, z: number, meter: number, arah: number, P: number, L: number): Letak => ({ id, x, z, meter, y: dariMeter(meter), arah, P, L });
export const LETAK: Letak[] = [
  B("perth", -45, -232, 35, 1.35, 63, 14), B("houston", -138, -272, 35, 1.75, 67, 15), B("deruyter", 45, -290, 69, 1.4, 63, 13), B("java", 130, -226, 68, 1.9, 60, 13), B("exeter", 220, -288, 60, 1.5, 63, 14),
  B("tampomas", 296, -204, 50, 0.7, 57, 18), B("u168", -232, -292, 21, 1.3, 38, 9), B("indonoor", -216, -212, 16.5, 1.5, 38, 15), B("kalakae", -312, -285, 21, 0.9, 26, 8),
  B("liberty", -336, -196, 29, 0.35, 54, 15), B("boga", -417, -262, 34, 1.2, 30, 15), B("jemeluk", -400, -132, 12, 2.1, 23, 9), B("bajo", -488, -190, 25, 0.3, 25, 14),
  B("belitung", -402, -34, 17, 0.8, 19, 11), B("intan", -478, -72, 26, 1.9, 24, 9), B("jepara", -518, -130, 28, 0.4, 21, 11), B("cirebon", -500, 26, 54, 1.2, 26, 13), B("karawang", -414, 62, 45, 2.4, 19, 10),
  B("geldermalsen", -336, 40, 28, 0.15, 33, 15), B("teksing", -470, 124, 30, 0.9, 37, 16), B("buaya", -372, 118, 19, 1.5, 21, 10), B("flor", -496, 214, 35, 2.2, 33, 17),
  B("boelongan", -420, 208, 29, 0.6, 39, 13), B("bangka", -350, 192, 29, 1.1, 42, 13), B("molas", -372, 280, 38, 1.6, 36, 12),
  B("p47", -282, 292, 28, 0.7, 13, 13), B("ambon", -286, 212, 19, 2.5, 12, 12), B("tablasufa", -205, 238, 29, 2.9, 36, 13), B("kaimana", -122, 288, 34, 1.2, 45, 14), B("aquila", -40, 234, 35, 1.7, 58, 19), B("catalina", 28, 296, 27, 2.7, 21, 32),
  B("bima", 105, 236, 25, 1.4, 40, 13), B("natu", 182, 292, 29, 1.8, 36, 14), B("morotai", 248, 236, 45, 2.2, 16, 17), B("ternate", 306, 190, 34, 2.6, 35, 12), B("nanggala", 150, -101, 838, 1.57, 39, 13),
];
/** Gerbang dan menara batu yang menghias wilayah luar, jadi penanda jalan juga. */
export interface Alam extends Omit<Letak, "id" | "meter"> { id: "gerbang" | "menara"; alam: true; skala: number }
const A = (id: Alam["id"], x: number, z: number, arah: number, skala = 1): Alam => ({ id, alam: true, x, z, y: 0, arah, skala, P: (id === "gerbang" ? 5 : 15) * skala, L: (id === "gerbang" ? 26 : 15) * skala });
export const ALAM: Alam[] = [
  // Titik yang paling datar di sekitarnya, supaya kedua kaki gerbang sama-sama menapak.
  A("gerbang", -136, -208, 0.52, 1.15), A("gerbang", 56, -224, 2.09), A("gerbang", 244, -246, 1.05, 0.95), A("gerbang", -410, -188, 0.52), A("gerbang", -446, -144, 1.05, 1.1), A("gerbang", -470, -16, 1.05, 1.1), A("gerbang", -234, 274, 2.88, 1.15), A("gerbang", -96, 228, 2.09), A("gerbang", 82, 270, 1.83, 1.1), A("gerbang", 221, 262, 2.88),
  A("menara", -174, -340, 0.4, 1.2), A("menara", -270, -258, 1.4), A("menara", -26, -274, 2.4, 1.3), A("menara", 206, -220, 0.2, 1.1), A("menara", -380, -322, 1), A("menara", -438, -234, 2, 1.1), A("menara", -576, -82, 0.7, 1.2), A("menara", -446, -92, 2.8), A("menara", -528, 130, 1.7, 1.2), A("menara", -552, 204, 0.3), A("menara", -316, 246, 1.1, 1.1), A("menara", -158, 258, 2.6), A("menara", 188, 228, 0.9, 1.2), A("menara", 302, 288, 1.8),
];
const PETA = new Map(LETAK.map((l) => [l.id, l]));
export const letak = (id: IdBangkai) => PETA.get(id)!;
/** Kedalaman singkat untuk label. Flor de la Mar belum pernah ditemukan, jadi angkanya tidak disebut. */
export const kataDalam = (id: IdBangkai) => (id === "flor" ? "" : `${Math.round(letak(id).meter)} m`);
/** Bangkai baru bisa dipindai dari dekat kedalamannya, bukan dari atas jauh. */
export const batasPindai = (l: Letak) => l.y + (l.id === "nanggala" ? 5 : 9);

/** Jarak dari titik ke badan bangkai kalau dilihat dari atas (0 di dalamnya). */
export function jarakBangkai(l: Letak | Alam, x: number, z: number) {
  const s = Math.sin(l.arah), c = Math.cos(l.arah), dx = x - l.x, dz = z - l.z, h = Math.max(0, (l.P - l.L) / 2), u = Math.max(-h, Math.min(h, dx * s + dz * c));
  return Math.max(0, Math.hypot(dx - s * u, dz - c * u) - l.L / 2);
}
// Daftar per petak supaya tidak semua bangkai dihitung untuk tiap titik dasar laut.
const SISI = 64, DEKAT = new Map<number, (Letak | Alam)[]>();
for (const l of [...LETAK, ...ALAM]) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { const k = (Math.floor(l.x / SISI) + i) * 1000 + Math.floor(l.z / SISI) + j; if (!DEKAT.get(k)?.push(l)) DEKAT.set(k, [l]); }
const KOSONG: (Letak | Alam)[] = [];
export const bangkaiDekat = (x: number, z: number) => DEKAT.get(Math.floor(x / SISI) * 1000 + Math.floor(z / SISI)) ?? KOSONG;

export type IdWilayah = "taman" | "jurang" | "sunda" | "jawa" | "bali" | "rempah" | "sulawesi" | "timur";
export const WILAYAH: Record<IdWilayah, { nama: string; ket: string; titik: [number, number][] }> = {
  taman: { nama: "Taman Karang", ket: "Rumah ikan badut dan teman-temannya", titik: [] }, jurang: { nama: "Jurang Laut", ket: "Turun ke zona senja dan zona gelap", titik: [] },
  sunda: { nama: "Selat Sunda", ket: "Dua kapal penjelajah beristirahat di sini", titik: [[-90, -252]] }, jawa: { nama: "Laut Jawa", ket: "Tempat pertempuran laut besar tahun 1942", titik: [[45, -280], [160, -255], [290, -215], [-225, -255], [-300, -290]] },
  bali: { nama: "Pesisir Bali dan Flores", ket: "Pasir hitam dari gunung api", titik: [[-345, -195], [-410, -230], [-400, -130], [-490, -200]] }, rempah: { nama: "Jalur Rempah", ket: "Kapal kayu dari masa kerajaan sampai VOC", titik: [[-400, -30], [-490, -80], [-500, 30], [-410, 70], [-470, 130], [-490, 215], [-425, 205]] },
  sulawesi: { nama: "Sulawesi Utara", ket: "Karang lunak dan kapal barang tua", titik: [[-350, 200], [-372, 280]] }, timur: { nama: "Indonesia Timur", ket: "Sisa perang di Maluku, Papua, dan Nusa Tenggara", titik: [[-282, 250], [-205, 238], [-122, 280], [-40, 240], [28, 290], [105, 240], [182, 290], [248, 236], [306, 190]] },
};
/** Seberapa jauh di luar laut lama: 0 di terumbu dan jurang tempat cerita, 1 di wilayah baru. */
export function luas(x: number, z: number) {
  const m = (v: number, a: number, b: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, awal = 188 - 44 * m(x, -20, 90);
  return Math.max(m(Math.abs(z), awal, awal + 48), m(-x, 338, 392));
}
export function wilayahDi(x: number, z: number): IdWilayah {
  if (luas(x, z) < 0.35) return x > 30 ? "jurang" : "taman"; let r: IdWilayah = "timur", j = 1e9;
  for (const [id, w] of Object.entries(WILAYAH) as [IdWilayah, (typeof WILAYAH)[IdWilayah]][]) for (const [a, b] of w.titik) { const d = Math.hypot(x - a, z - b); if (d < j) { j = d; r = id; } } return r;
}
