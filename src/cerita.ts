import type { IdBiota } from "./biota.js";

/** Urutan cerita. Yang disimpan namanya, jadi tahap baru boleh disisipkan. */
export const ALUR = ["cariBadut", "antarBadut", "tetangga", "plastik", "dugong", "lumba", "balap", "raksasa", "keSenja", "polaLentera", "polaKapak", "polaVampir", "elevator", "penyelam", "kapalTua", "lampuPancing", "mataRaksasa", "jejak", "jamuan", "cerobong", "palung", "tamat"] as const;
export type Tahap = (typeof ALUR)[number];

// ---------- kemampuan Kunang ----------
export type IdSkill = "mantis" | "napas" | "sonar" | "turbo" | "lambung1" | "merah" | "jubah" | "telinga" | "lambung2" | "umpan" | "lambung3" | "ekor" | "senter" | "pelangi" | "kunang" | "emas";
export interface Skill { id: IdSkill; nama: string; dari: IdBiota; ket: string; cara: string; /** Didapat setelah tahap ini, atau setelah sekian halaman jurnal. */ tahap?: Tahap; halaman?: number }
/** Tiap kemampuan meniru hewan sungguhan. */
export const SKILL: Skill[] = [
  { id: "mantis", nama: "Mata Udang Mantis", dari: "mantis", ket: "Memindai lebih cepat dan dari tempat yang lebih jauh.", cara: "Otomatis", tahap: "tetangga" },
  { id: "napas", nama: "Napas Dugong", dari: "dugong", ket: "Oksigen Kunang jauh lebih awet.", cara: "Otomatis", tahap: "dugong" },
  { id: "sonar", nama: "Sonar Lumba-lumba", dari: "lumba", ket: "Kirim bunyi, dengarkan gemanya, dan temukan biota yang belum dikenal.", cara: "Tombol Sonar (R)", tahap: "lumba" },
  { id: "turbo", nama: "Turbo Layaran", dari: "layaran", ket: "Melesat kencang selama beberapa detik.", cara: "Tombol Turbo (Shift)", tahap: "balap" },
  { id: "lambung1", nama: "Lambung Baja", dari: "pausbiru", ket: "Tahan tekanan sampai 1.000 meter.", cara: "Otomatis", tahap: "raksasa" },
  { id: "merah", nama: "Lampu Merah Loosejaw", dari: "loosejaw", ket: "Hewan laut dalam umumnya tidak melihat warna merah, jadi mereka tidak kaget.", cara: "Tombol Lampu (Q)", tahap: "polaVampir" },
  { id: "jubah", nama: "Jubah Cahaya", dari: "kapak", ket: "Kunang menyamar dengan cahaya. Hewan pemalu tidak kabur lagi.", cara: "Otomatis", tahap: "elevator" },
  { id: "telinga", nama: "Telinga Paus Sperma", dari: "paus", ket: "Sonar mendengar tiga biota sekaligus dan menyebut di mana mereka.", cara: "Otomatis saat memakai sonar", tahap: "penyelam" },
  { id: "lambung2", nama: "Lambung Titanium", dari: "cuvier", ket: "Tahan tekanan sampai 4.000 meter.", cara: "Otomatis", tahap: "kapalTua" },
  { id: "umpan", nama: "Pancing Cahaya", dari: "angler", ket: "Cahaya kecil memanggil biota di sekitarmu supaya mendekat.", cara: "Tombol Pancing (F)", tahap: "lampuPancing" },
  { id: "lambung3", nama: "Lambung Palung", dari: "snailfish", ket: "Tahan tekanan di palung, lebih dari 8.000 meter.", cara: "Otomatis", tahap: "cerobong" },
  { id: "ekor", nama: "Ekor Tuna", dari: "tuna", ket: "Kunang berenang lebih cepat.", cara: "Otomatis", halaman: 15 },
  { id: "senter", nama: "Senter Mata Raksasa", dari: "cumiraksasa", ket: "Lampu menjangkau lebih jauh dan lebih terang.", cara: "Otomatis", halaman: 35 },
  { id: "pelangi", nama: "Jejak Pelangi", dari: "sisir", ket: "Gelembung Kunang berwarna pelangi.", cara: "Otomatis", halaman: 55 },
  { id: "kunang", nama: "Cahaya Kunang-kunang", dari: "cumikunang", ket: "Kunang bercahaya lembut dan menerangi sekelilingnya.", cara: "Otomatis", halaman: 80 },
  { id: "emas", nama: "Kunang Emas", dari: "lentera", ket: "Hadiah untuk penjelajah yang melengkapi 108 halaman jurnal.", cara: "Otomatis", halaman: 108 },
];

// ---------- misi ----------
/** pindai: biota yang harus dicatat. butuh: berapa yang cukup (kosong = semuanya). */
export interface Misi { bab: string; judul: string; tugas: string; pindai?: IdBiota[]; butuh?: number; selesai?: string[] }
const B1 = "Bab 1: Terumbu Karang", B2 = "Bab 2: Laut Lepas", B3 = "Bab 3: Zona Sedang", B4 = "Bab 4: Zona Dalam", B5 = "Bab 5: Cerobong dan Palung";
export const MISI: Record<Tahap, Misi> = {
  cariBadut: { bab: B1, judul: "Rumah yang Hilang", tugas: "Ada ikan badut tersesat. Ikuti panah, lalu tekan Pindai." },
  antarBadut: { bab: B1, judul: "Rumah yang Hilang", tugas: "Antar ikan badut ke rumah yang bertentakel panjang." },
  tetangga: { bab: B1, judul: "Tetangga Karang", tugas: "Kenalan dengan 5 penghuni terumbu.", butuh: 5, pindai: ["bluetang", "kupu", "bidadari", "singa", "kakatua", "buntal", "mandarin", "moorish", "trigger", "kerapu", "paribintik", "penyusisik", "ularlaut", "bintangbiru", "bulubabi", "teripang", "gurita", "kima", "mantis", "hiuperawat", "hiukarang", "cumikarang", "barakuda", "uburbulan"],
    selesai: ["Lima kenalan baru! Terumbu karang itu seperti kota. Semua punya rumah dan pekerjaan.", "Nenek membuat lensa baru untuk Kunang. Contekannya dari mata udang mantis, salah satu mata terhebat di laut."] },
  plastik: { bab: B1, judul: "Ubur-ubur Palsu", tugas: "Kumpulkan 5 kantong plastik sebelum dimakan penyu." },
  dugong: { bab: B1, judul: "Kebun di Bawah Laut", tugas: "Cari padang lamun, lalu catat lamun dan dugong yang merumput di sana.", pindai: ["lamun", "dugong"],
    selesai: ["Dugong makan lamun, dan lamun yang dirumput tumbuh segar lagi. Mereka saling membutuhkan.", "Dugong bernapas dengan tenang supaya hemat tenaga. Sekarang oksigen Kunang juga lebih awet."] },
  lumba: { bab: B2, judul: "Sahabat yang Bersiul", tugas: "Ada suara klik dari laut lepas. Temui lumba-lumba.", pindai: ["lumba"],
    selesai: ["Lumba-lumba melihat dengan suara. Ia mengirim bunyi klik, lalu mendengarkan gemanya.", "Nenek meniru caranya. Tekan Sonar, dan Kunang akan menunjukkan biota yang belum kamu kenal."] },
  balap: { bab: B2, judul: "Balapan di Laut Biru", tugas: "Kejar dua perenang cepat: tuna sirip kuning dan ikan layaran.", pindai: ["tuna", "layaran"],
    selesai: ["Lihat bentuk badan mereka? Ramping di depan dan belakang, jadi air mudah mengalir.", "Kunang sekarang punya Turbo. Tekan sekali, lalu pegangan!"] },
  raksasa: { bab: B2, judul: "Tiga Raksasa Lembut", tugas: "Catat hiu paus, paus bungkuk, dan paus biru.", pindai: ["hiupaus", "bungkuk", "pausbiru"],
    selesai: ["Tiga raksasa, dan makanan mereka malah kecil-kecil: plankton dan krill.", "Ingat, ya. Hiu paus itu ikan, sedangkan paus biru dan paus bungkuk itu mamalia seperti kita.", "Lambung baja sudah terpasang. Ayo turun ke tempat cahaya matahari mulai habis."] },
  keSenja: { bab: B3, judul: "Menuju Zona Sedang", tugas: "Menyelam lebih dalam dari 300 meter." },
  polaLentera: { bab: B3, judul: "Sinyal dalam Gelap", tugas: "Pindai ikan dengan titik cahaya berbaris di badan." },
  polaKapak: { bab: B3, judul: "Sinyal dalam Gelap", tugas: "Pindai ikan yang cahayanya di perut, menyorot ke bawah." },
  polaVampir: { bab: B3, judul: "Sinyal dalam Gelap", tugas: "Turun lagi. Pindai biota dengan cahaya di ujung lengan." },
  elevator: { bab: B3, judul: "Lift Raksasa", tugas: "Catat krill, siphonophore, dan cumi kunang-kunang.", pindai: ["krill", "siphon", "cumikunang"],
    selesai: ["Setiap malam, banyak hewan zona ini naik mencari makan. Saat pagi mereka turun lagi. Itu perpindahan hewan terbesar di Bumi, dan terjadi setiap hari!", "Kamu juga melihat cara mereka menyamar dengan cahaya. Sekarang Kunang punya jubah cahaya, jadi hewan pemalu tidak akan kabur."] },
  penyelam: { bab: B3, judul: "Juara Menyelam", tugas: "Catat paus sperma dan paus paruh Cuvier.", pindai: ["paus", "cuvier"],
    selesai: ["Paus Cuvier pernah menyelam hampir tiga kilometer dengan sekali tarikan napas. Hebat, kan?", "Eh, sebentar. Ada sinyal lemah dari arah tebing. Nenek kenal nada itu.", "Itu Senja, kapal lama Nenek. Dia hilang tiga puluh tahun lalu. Tolong cari dia, ya."] },
  kapalTua: { bab: B3, judul: "Kapal Tua Nenek", tugas: "Cari bangkai kapal di langkan tebing." },
  lampuPancing: { bab: B4, judul: "Lampu yang Menipu", tugas: "Catat anglerfish dan belut pelikan.", pindai: ["angler", "pelikan"],
    selesai: ["Di sini makanan jarang lewat. Karena itu ada yang memancing dengan cahaya, dan ada yang mulutnya sebesar kantong.", "Kunang juga punya pancing cahaya sekarang. Tekan Pancing, dan biota di sekitarmu akan mendekat."] },
  mataRaksasa: { bab: B4, judul: "Mata Sebesar Bola Basket", tugas: "Cari cumi-cumi raksasa. Coba pakai Pancing kalau dia jauh.", pindai: ["cumiraksasa"],
    selesai: ["Kamu bertemu dia! Dulu pelaut mengira hewan ini monster. Ternyata dia hanya cumi yang sangat besar.", "Sekarang bantu Nenek mencari paus tua dalam rekaman itu. Dia pasti sudah sampai di dasar. Ikuti jejak tulangnya."] },
  jejak: { bab: B4, judul: "Jejak Jamuan", tugas: "Turun ke dasar dan ikuti jejak tulang." },
  jamuan: { bab: B4, judul: "Jamuan di Dasar Laut", tugas: "Susun siapa makan siapa." },
  cerobong: { bab: B5, judul: "Kota Tanpa Matahari", tugas: "Di cerobong air panas, catat cacing tabung, kepiting yeti, dan udang ventilasi.", pindai: ["cacingtabung", "yeti", "udangvent"],
    selesai: ["Di sini tidak ada cahaya matahari sama sekali. Bakteri membuat makanan dari zat kimia di air panas, dan semua hidup dari mereka. Namanya kemosintesis.", "Tinggal satu tempat lagi, tempat paling dalam. Lambung Palung sudah siap. Kamu berani?"] },
  palung: { bab: B5, judul: "Titik Paling Dalam", tugas: "Turun ke palung, lalu catat snailfish dan amfipoda raksasa.", pindai: ["snailfish", "amfipod"],
    selesai: ["Kedalaman lebih dari 7.000 meter, dan masih ada yang hidup dengan tenang di sini.", "Nenek tidak pernah sampai ke tempat ini. Tapi hari ini, lewat matamu, Nenek melihatnya."] },
  tamat: { bab: "Penjelajah Bebas", judul: "Isi Penuh Jurnalnya", tugas: "Kenali semua penghuni laut dan bangkai bersejarah. Panah menunjuk ke yang belum ketemu." },
};

export const DIALOG = {
  pembuka: [
    "Halo, Penyelam! Ini Nenek Sagara, dari kapal di atasmu.",
    "Dulu Nenek menjelajah laut dan menulis jurnal. Tapi jurnalnya basah, dan 108 halamannya terhapus.",
    "Ada tempat yang tidak pernah Nenek capai: dasar laut dan palung yang paling dalam.",
    "Sekarang ada Kunang, kapal kecil ini. Setiap kali kamu mengenal penghuni laut, Kunang bisa belajar kemampuan baru. Maukah kamu melanjutkan perjalanan Nenek?",
  ],
  badutKetemu: ["Kasihan, dia terpisah dari keluarganya. Sekarang dia mengikuti Kunang.", "Ikan badut punya sahabat yang tentakelnya menyengat. Ikuti panah, dan cari rumah yang cocok, ya."],
  misi1: ["Dia pulang! Tentakel itu menyengat ikan lain, tapi tidak menyengat dia. Saling menjaga begini namanya simbiosis.", "Masih banyak tetangganya di sini. Ayo kenalan dengan lima di antaranya. Yang mana saja boleh."],
  plastikMulai: ["Tunggu, Nenek lihat ada yang melayang di dekat penyu. Itu bukan ubur-ubur, itu kantong plastik!", "Penyu sering salah mengira plastik sebagai makanan. Kalau tertelan, perutnya terasa penuh padahal ia kelaparan.", "Ada lima kantong di sekitar teras. Dekati, lalu tekan Pindai untuk mengambilnya."],
  plastikBeres: ["Bersih! Penyu-penyu itu bisa makan dengan tenang. Terima kasih, Penyelam.", "Di dekat sini ada kebun hijau yang luas. Yuk, lihat siapa yang sedang makan di sana."],
  lampuRusak: ["Kunang? Lampumu mati! Tenang, jangan panik. Lihat sekelilingmu.", "Di sini banyak makhluk membuat cahayanya sendiri. Namanya bioluminesensi, dan tiap jenis punya pola berbeda.", "Rekam tiga pola cahaya supaya lampumu menyala lagi. Pertama, cari titik-titik yang berbaris di badan."],
  polaKapak: ["Satu pola terekam! Berikutnya, cari yang cahayanya di perut dan menyorot ke bawah."],
  polaVampir: ["Tinggal satu! Turun lebih dalam. Cari cahaya biru di ujung lengan yang melambai."],
  misi2: ["Lampumu hidup lagi! Kamu menemukan jalan dengan membaca cahaya mereka.", "Nenek tambahkan lampu merah, meniru ikan loosejaw. Banyak hewan di sini tidak bisa melihat warna merah."],
  rekaman: ["Hari ketiga. Kedalaman 900 meter. Lambung mulai berderit.", "Tadi seekor paus sperma tua lewat, pelan sekali, lalu tenggelam ke bawah. Aku ingin mengikutinya.", "Tapi Senja tidak akan kuat. Aku harus meninggalkannya di sini dan naik. Semoga suatu hari ada yang meneruskan."],
  kapalTua: ["Suara Nenek waktu muda. Nenek kira rekaman itu sudah hilang.", "Bawalah pelat titanium dari Senja. Dengan itu, Kunang bisa turun sampai ke dasar.", "Di bawah sana gelap total. Kalau ada lampu kecil yang menggantung sendirian, jangan langsung percaya, ya."],
  jejak: [
    ["Ini tulang belakang paus! Arus dan pemakan bangkai menyebarkan potongannya.", "Kita di jalan yang benar. Ikuti panah ke jejak berikutnya."],
    ["Lihat benda merah berumbai itu. Itu cacing Osedax, cacing pemakan tulang. Mereka tidak punya mulut, tapi melarutkan tulang dengan asam.", "Kalau mereka ada di sini, rangkanya pasti tidak jauh."],
    ["Tulang rusuk! Dan tulangnya makin rapat. Kita hampir sampai."],
  ],
  jamuanKetemu: ["Itu dia, rangka paus. Jadi inilah jamuannya.", "Paus yang mati tenggelam ke sini, lalu memberi makan banyak makhluk selama puluhan tahun.", "Coba susun dari awal: dari mana makanan ini berasal?"],
  jamuanBeres: ["Tepat! Dari cahaya matahari di atas sana, sampai ke dasar yang tidak pernah terang.", "Tapi alat Kunang menangkap sesuatu yang aneh di timur. Airnya panas sekali! Ada kehidupan di sana yang tidak butuh matahari. Coba lihat."],
  tamat: ["Dari terumbu yang terang sampai palung yang gelap, semuanya tersambung.", "Terima kasih, Penyelam. Kunang boleh kamu pakai terus. Masih ada halaman jurnal yang menunggu, dan halaman terakhirnya kamu yang menulis."],
};

/** Jawaban kalau pola cahaya yang dipindai bukan yang diminta. */
export const SALAH_POLA: Partial<Record<IdBiota, string>> = {
  lentera: "Itu ikan lentera, cahayanya berbaris di badan. Bukan itu yang kita cari sekarang.",
  kapak: "Itu ikan mata kapak, cahayanya di perut. Bukan itu yang kita cari sekarang.",
  vampir: "Itu cumi vampir, cahayanya di ujung lengan. Bukan itu yang kita cari sekarang.",
};

/** Rantai makanan bab 4, urut dari sumber energi. */
export const RANTAI = [
  { id: "fito", nama: "Fitoplankton", ket: "Membuat makanan dari cahaya matahari" },
  { id: "zoo", nama: "Zooplankton", ket: "Hewan mungil pemakan fitoplankton" },
  { id: "cumi", nama: "Cumi-cumi", ket: "Pemburu hewan yang lebih kecil" },
  { id: "paus", nama: "Paus Sperma", ket: "Penyelam pemburu cumi" },
  { id: "isopoda", nama: "Isopoda Raksasa", ket: "Pemakan bangkai di dasar" },
] as const;
