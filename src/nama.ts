// Nama panggilan di papan peringkat dirangkai dari daftar ini, bukan diketik.
// Jadi tidak ada nama asli anak atau kata kasar yang bisa tampil.
import type { IdBiota } from "./biota.js";

export const HEWAN: Partial<Record<IdBiota, string>> = {
  badut: "Ikan Badut", bluetang: "Blue Tang", kupu: "Kupu-kupu", buntal: "Buntal", kudalaut: "Kuda Laut", kerapu: "Kerapu", tuna: "Tuna", layaran: "Layaran", mola: "Mola", lumba: "Lumba-lumba", dugong: "Dugong", manta: "Manta",
  hiupaus: "Hiu Paus", bungkuk: "Paus Penyanyi", pausbiru: "Paus Biru", penyusisik: "Penyu Sisik", bintangbiru: "Bintang Biru", mantis: "Udang Mantis", orca: "Orca", dumbo: "Gurita Dumbo", krill: "Krill", yeti: "Kepiting Yeti", lentera: "Ikan Lentera", paus: "Paus Penyelam",
};
export const SIFAT = ["Lincah", "Ceria", "Berani", "Cerdas", "Gesit", "Ramah", "Tangguh", "Riang", "Teliti", "Hebat", "Sabar", "Kompak", "Mungil", "Gembira", "Perkasa", "Bersinar", "Jenaka", "Tenang", "Setia", "Cekatan", "Rajin", "Semangat", "Baik Hati", "Penjelajah"];

export function namaAcak(acak: (sampai: number) => number) {
  const d = Object.entries(HEWAN) as [IdBiota, string][], [hewan, sebutan] = d[acak(d.length)];
  return { hewan, nama: `${sebutan} ${SIFAT[acak(SIFAT.length)]} ${acak(998) + 2}` };
}
