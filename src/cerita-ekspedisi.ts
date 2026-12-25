// Naskah tiga ekspedisi pertama dan daftar semuanya. Lanjutannya ada di cerita-ekspedisi-2.ts. Berkas ini ikut dipakai server (jumlah bagian) dan alat perekam suara, jadi jangan menyentuh DOM di sini.
import type { IdBangkai } from "./bangkai.js";
import type { IdBiota } from "./biota.js";
import { BOTOL, BUKTI_MONSTER, GUNUNG, HARTA, MALAM, MONSTER, RADIO, RADIO_LIMA, SURAT, UNDANG_RADIO } from "./cerita-ekspedisi-2.js";

export const EKSPEDISI = ["detektif", "penolong", "arkeolog", "malam", "monster", "gunung", "harta"] as const;
export type IdEkspedisi = (typeof EKSPEDISI)[number];
/** Tiap ekspedisi punya bagian sebanyak ini. Progres disimpan setiap satu bagian selesai. */
export const BAGIAN = 5;
/** Peta Nenek terdiri dari empat potong. Kalau lengkap, ekspedisi terakhir terbuka. */
export const POTONG_PETA = 4;

export type IdHiasan = "topi" | "pelampung" | "bendera" | "lentera" | "robot" | "sirene" | "bintang";
export type IdBenda = IdHiasan | "koin" | "mangkuk" | "guci" | "tumpukan" | "botol" | "cangkang" | "gunung" | "peti";
export interface InfoEkspedisi { id: IdEkspedisi; nama: string; kasus: string; ajakan: string; bagian: string[]; hadiah: IdHiasan; namaHadiah: string; ketHadiah: string }
export const INFO: Record<IdEkspedisi, InfoEkspedisi> = {
  detektif: { id: "detektif", nama: "Detektif Laut", kasus: "Kamera yang Hilang", ajakan: "Kamera Nenek dicuri semalam! Cari petunjuk, tanyai saksi, lalu kejar pelakunya.",
    bagian: ["Tempat Kejadian", "Tiga Saksi", "Papan Tersangka", "Kejar Pelakunya!", "Tukar Barang"], hadiah: "topi", namaHadiah: "Topi Detektif", ketHadiah: "Topi untuk detektif yang teliti. Sekarang terpasang di atas kapalmu!" },
  penolong: { id: "penolong", nama: "Tim Penolong", kasus: "Panggilan Darurat", ajakan: "Seekor penyu terjerat, dan ada suara kecil memanggil dari laut lepas. Waktunya sedikit!",
    bagian: ["Jaring Hantu", "Berpacu ke Permukaan", "Bisikan dari Laut Lepas", "Kepungan Orca", "Pulang"], hadiah: "pelampung", namaHadiah: "Pelampung Penyelamat", ketHadiah: "Tanda untuk penolong yang berani. Sekarang terpasang di kedua sisi kapalmu!" },
  malam: { id: "malam", nama: "Penjelajah Malam", kasus: "Foto Sebelum Fajar", ajakan: "Potret hewan malam yang pemalu tanpa ketahuan. Waktumu hanya sampai matahari terbit!",
    bagian: ["Laut yang Menyala", "Mengendap-endap", "Penjaga Gua", "Pesta Manta", "Berpacu dengan Fajar"], hadiah: "lentera", namaHadiah: "Lentera Malam", ketHadiah: "Lentera untuk penjelajah yang sabar. Sekarang menyala di kapalmu!" },
  monster: { id: "monster", nama: "Pemburu Misteri", kasus: "Monster Bermata Dua", ajakan: "Ada yang menggeram di teluk yang gelap, dan matanya menyala. Berani mencari tahu siapa dia?",
    bagian: ["Geraman di Kegelapan", "Jejak yang Aneh", "Di Balik Kabut", "Baterai Terakhir", "Hutan Ubur-ubur"], hadiah: "robot", namaHadiah: "Kiko si Robot", ketHadiah: "Sahabat baru yang setia. Sekarang dia ikut berlayar di atas kapalmu!" },
  gunung: { id: "gunung", nama: "Tim Siaga", kasus: "Gunung yang Terbangun", ajakan: "Gunung api bawah laut mau meletus! Selamatkan semua hewan sebelum lavanya datang.",
    bagian: ["Getaran Pertama", "Semua Mengungsi!", "Hujan Batu", "Kejaran Lava", "Tanah Baru"], hadiah: "sirene", namaHadiah: "Lampu Siaga", ketHadiah: "Lampu untuk penolong yang sigap. Sekarang terpasang di atas kapalmu!" },
  harta: { id: "harta", nama: "Harta Nenek", kasus: "Ujung Peta", ajakan: "Petanya sudah utuh! Ikuti tiga tanda rahasia, dan temukan harta yang disembunyikan tiga puluh tahun.",
    bagian: ["Tiga Tanda", "Pintu Rahasia", "Dikejar Pemburu", "Malam Seribu Cahaya", "Harta yang Sebenarnya"], hadiah: "bintang", namaHadiah: "Bintang Penjaga Laut", ketHadiah: "Tanda untuk penjaga laut sejati. Sekarang bersinar di puncak kapalmu!" },
  arkeolog: { id: "arkeolog", nama: "Arkeolog Cilik", kasus: "Kapal Tanpa Nama", ajakan: "Badai membuka bangkai misterius. Pecahkan rahasianya sebelum pemburu harta datang!",
    bagian: ["Sinyal Setelah Badai", "Menyapu Pasir", "Mangkuk yang Pecah", "Kapal Apa Ini?", "Pemburu Harta"], hadiah: "bendera", namaHadiah: "Bendera Penjelajah", ketHadiah: "Bendera untuk penjaga sejarah. Sekarang berkibar di belakang kapalmu!" },
};

/** Dibuka setelah ikan badut pulang. */
export const UNDANGAN = [
  "Penyelam, radio Nenek ramai sekali hari ini. Ada yang kehilangan barang, ada yang butuh pertolongan, dan ada kapal aneh muncul dari pasir!",
  "Tekan tombol Ekspedisi kapan saja kamu mau berpetualang. Misi yang ini tetap menunggumu.",
];

/** Muncul bersama panah kalau anak sudah lama mencari. */
export const BANTUAN = "Perlu bantuan? Ikuti panahnya, ya.";

// ---------- 1. Detektif Laut ----------
export type IdSaksi = "moorish" | "kakatua" | "mantis";
export const DETEKTIF = {
  buka: [
    "Penyelam, ini gawat! Semalam kamera bawah laut Nenek hilang dari perkemahan.",
    "Mulai sekarang kamu detektifnya. Ada tiga petunjuk di sekitar perkemahan, dan tidak ada panah yang menunjukkannya.",
    "Dengarkan alat pelacakmu. Makin dekat dengan petunjuk, bunyinya makin cepat.",
  ],
  petunjuk: [
    "Tumpukan cangkang kosong! Ada yang makan kerang dan kepiting di sini, lalu membuang sisanya di satu tempat.",
    "Airnya hitam seperti tumpahan tinta. Hmm, siapa yang menyemburkan tinta kalau kaget?",
    "Lihat bekas bulat-bulat kecil di pasir ini, berbaris rapi seperti cap. Pelakunya tidak berjalan memakai kaki biasa.",
  ],
  saksiMulai: ["Tiga petunjuk terkumpul! Tapi kita belum tahu siapa pelakunya. Ayo cari saksi mata.", "Nenek hanya tahu ciri-ciri mereka. Kamu yang harus mengenali."],
  ciri: {
    moorish: "Saksi pertama memakai pita putih panjang di punggungnya.",
    kakatua: "Saksi kedua paruhnya keras seperti burung. Warnanya hijau dan merah muda.",
    mantis: "Saksi ketiga mungil dan warna-warni. Matanya menonjol, dan bisa melirik ke dua arah.",
  } as Record<IdSaksi, string>,
  kesaksian: {
    moorish: "Semalam aku melihat bayangan lewat di celah batu yang sempit sekali. Badannya pasti tidak bertulang!",
    kakatua: "Aku sedang tidur dalam selimut lendirku. Tiba-tiba batu di sebelahku berganti warna, lalu berjalan pergi!",
    mantis: "Mataku melihat semuanya. Aku menghitung lengannya. Satu, dua, tiga, sampai delapan. Pas delapan!",
  } as Record<IdSaksi, string>,
  papan: ["Semua kesaksian sudah masuk. Sekarang kita coret tersangka yang tidak cocok, satu per satu."],
  hasil: ["Tinggal satu tersangka, dan semua bukti cocok. Pelakunya gurita!", "Cepat, datangi sarangnya sebelum dia pindah!"],
  kepergok: ["Itu dia! Kamera Nenek ada di lengannya!"],
  kabur: "Dia kabur! Kejar, jangan sampai hilang dari pandangan!",
  tinta: "Awas, tinta!",
  menyamar: "Dia menghilang! Gurita pandai menyamar jadi batu. Cari batu yang matanya terbuka!",
  batuAsli: "Ini batu sungguhan. Perhatikan lagi, ada satu batu yang bergerak.",
  ketahuan: ["Ketahuan! Dia lari lagi! Kejar!", "Hebat, matamu tajam! Terus kejar, dia mulai lelah!", "Dapat! Dia lari pulang ke sarangnya. Sekarang dia terkepung!"],
  terkepung: [
    "Berhenti dulu, jangan ditakuti. Sebenarnya gurita bukan pencuri jahat.",
    "Dia penasaran pada benda baru, dan suka menumpuk batu atau cangkang di depan sarangnya seperti pintu.",
    "Kita ajak dia bertukar. Ambil cangkang besar di dekat sini, lalu berikan kepadanya.",
  ],
  cangkang: "Cangkangnya pas sekali! Bawa ke sarang gurita.",
  tukar: [
    "Dia mau! Cangkang untuk gurita, kamera untuk Nenek. Semua senang.",
    "Tahun 2010, seekor gurita di Selandia Baru benar-benar merebut kamera penyelam dan membawanya lari. Kameranya masih merekam!",
    "Eh, lihat di tumpukan barangnya. Ada botol kaca, dan di dalamnya ada kertas tergulung!",
  ],
};
export const TERSANGKA: { id: IdBiota; ket: string }[] = [
  { id: "ularlaut", ket: "Badannya panjang, dan bertulang belakang" }, { id: "gurita", ket: "Lengannya 8, badannya lentur, bisa berganti warna" },
  { id: "bintangbiru", ket: "Lengannya 5, warnanya tetap biru" }, { id: "cumikarang", ket: "Lengannya 8, ditambah 2 tentakel panjang" },
];
export interface Bukti<T extends string> { bukti: string; tanya: string; coret: T; benar: string }
export const BUKTI_DETEKTIF: Bukti<IdBiota>[] = [
  { bukti: "Kata Moorish Idol, badannya tidak bertulang.", tanya: "Siapa yang punya tulang belakang?", coret: "ularlaut", benar: "Tepat! Ular laut bertulang belakang. Coret!" },
  { bukti: "Kata ikan kakatua, dia bisa berganti warna.", tanya: "Siapa yang warnanya tetap sama?", coret: "bintangbiru", benar: "Betul! Bintang laut biru tidak bisa berganti warna. Coret!" },
  { bukti: "Kata udang mantis, lengannya pas delapan.", tanya: "Siapa yang punya tambahan dua tentakel?", coret: "cumikarang", benar: "Jeli sekali! Cumi-cumi punya dua tentakel tambahan, jadi semuanya sepuluh. Coret!" },
];

// ---------- 2. Tim Penolong ----------
export const PENOLONG = {
  buka: [
    "Sinyal darurat! Ada penyu terjerat jaring hantu di teras sebelah barat.",
    "Jaring hantu adalah jaring yang hilang atau dibuang ke laut. Tidak ada yang memegangnya, tapi ia terus menjerat hewan.",
    "Penyu bernapas dengan paru-paru seperti kita. Dia harus segera naik ke permukaan. Cepat, ikuti sinyalnya!",
  ],
  tiba: ["Itu dia! Jaringnya terikat empat simpul. Potong semuanya!", "Tapi jangan mengebut di dekatnya. Kalau kaget, dia meronta dan napasnya cepat habis."],
  panik: "Pelan-pelan! Penyunya ketakutan.",
  simpul: ["Satu simpul lepas!", "Dua! Sirip kirinya sudah bebas.", "Tiga! Bertahan ya, tinggal satu lagi!"],
  tipis: "Napasnya hampir habis! Cepat!",
  bebas: "Dia bebas! Tapi napasnya tinggal sedikit. Antar dia naik ke permukaan, sekarang!",
  dorong: "Dia melemah! Masuk ke bawahnya, lalu dorong dia naik!",
  menunggu: "Jangan jauh-jauh, dia masih lemas. Naik bersamanya!",
  napas: [
    "Dengar itu? Dia menarik napas panjang sekali. Kamu menyelamatkannya!",
    "Waktu tidur, penyu bisa menahan napas berjam-jam. Tapi kalau terjerat dan panik, oksigennya habis dalam hitungan menit.",
    "Jaringnya sudah Nenek angkat ke kapal. Tunggu. Radio Nenek menangkap suara lain, dari laut lepas.",
  ],
  bisikan: ["Kedengarannya seperti bisikan, dan sedih sekali. Tidak ada di peta.", "Ikuti suaranya. Setiap kali dia memanggil, arahnya terlihat sebentar di layarmu."],
  bayi: [
    "Anak paus bungkuk! Dia sendirian. Ke mana induknya?",
    "Anak paus memanggil induknya dengan bisikan. Peneliti menduga, itu supaya pemangsa tidak ikut mendengar.",
    "Coba tiru bisikannya, supaya dia percaya kepadamu.",
  ],
  percaya: ["Dia mendekat kepadamu! Dan dengar, jauh di timur ada yang menjawab. Itu induknya!", "Antar dia ke sana. Jangan terlalu cepat, dia masih kecil."],
  orca: [
    "Tunggu, jangan bergerak. Lihat sirip-sirip tinggi itu? Kawanan orca, dan mereka lapar.",
    "Orca tidak jahat, mereka juga perlu makan. Tapi hari ini kita jaga si kecil.",
    "Kapalmu bisa membuat tirai gelembung. Tunggu sampai orca dekat, baru tekan tombol Gelembung!",
  ],
  datang: ["Orca datang! Tunggu sampai dekat!", "Satu lagi datang! Siap-siap!", "Yang ini cepat sekali!", "Dua sekaligus! Bertahan!"],
  belum: "Belum! Tunggu lebih dekat.",
  usir: ["Berhasil! Dia berbalik. Ayo lanjut!", "Bagus! Terus maju!", "Hebat! Suara induknya makin dekat!"],
  lolos: "Hampir saja! Si kecil bersembunyi di balik kapalmu. Mereka datang lagi!",
  tertinggal: "Si kecil tertinggal. Tunggu dia, ya.",
  induk: "Itu induknya! Dia datang!",
  bersama: [
    "Induknya menerjang ke tengah kawanan, dan semua orca pergi. Paus bungkuk memang berani melindungi anaknya.",
    "Mereka bersama lagi, berkat kamu. Si kecil tidak mau jauh-jauh dari induknya.",
    "Oh ya, tadi Nenek memeriksa jaring hantu itu. Ada botol kaca tersangkut di sana, dan di dalamnya ada kertas tergulung!",
  ],
};

// ---------- 3. Arkeolog Cilik ----------
export type IdTemuan = "koin" | "tumpukan" | "guci" | "mangkuk" | "botol";
export const ARKEOLOG = {
  buka: [
    "Semalam badai besar lewat di Jalur Rempah. Pasirnya bergeser, dan ada bangkai kapal yang muncul!",
    "Kabar buruknya, kapal pemburu harta juga sedang ke sana. Mereka mau mengambil isinya untuk dijual.",
    "Kita harus sampai lebih dulu dan mencatat semuanya, supaya bangkai itu bisa dilindungi.",
  ],
  banding: "Di depanmu ada Kapal Karam Belitung. Pindai dulu, nanti kita bandingkan dengan temuan baru.",
  lacak: "Sekarang cari bangkai yang baru muncul. Pelacak logam berbunyi makin cepat kalau kamu makin dekat.",
  tiba: [
    "Kamu menemukannya! Kapal kayu tua, dan namanya belum kita ketahui.",
    "Ada lima gundukan pasir di sekelilingnya. Semprot pelan-pelan untuk membukanya.",
    "Kalau airnya keruh, tunggu jernih dulu. Arkeolog harus sabar, karena benda tua mudah rusak.",
  ],
  keruh: "Terlalu cepat! Airnya jadi keruh. Tunggu sampai jernih, ya.",
  temuan: {
    koin: { nama: "Koin Berlubang Kotak", teks: "Tulisan di koin ini menunjukkan ia dicetak di Tiongkok sekitar tahun 1130. Ini petunjuk umur yang bagus sekali!" },
    tumpukan: { nama: "Tumpukan Mangkuk", teks: "Masih bertumpuk rapi, sama seperti waktu dikemas ratusan tahun lalu. Berarti ini kapal dagang." },
    guci: { nama: "Guci Besar", teks: "Guci seperti ini dipakai untuk menyimpan barang selama pelayaran. Yang ini masih utuh!" },
    mangkuk: { nama: "Mangkuk Hijau Pucat", teks: "Buatan Fujian di Tiongkok, dari masa Dinasti Song. Sayang, sudah pecah. Mungkin bisa kita susun lagi." },
    botol: { nama: "Botol Kaca?", teks: "Aneh. Kaca seperti ini jauh lebih muda daripada kapalnya. Bagaimana botol ini bisa ada di sini? Simpan dulu, ya." },
  } as Record<IdTemuan, { nama: string; teks: string }>,
  rakit: "Putar tiap pecahan sampai gambarnya menyambung.",
  rakitBeres: ["Utuh lagi! Ada gambar bunga teratai di tengahnya. Indah, ya?", "Bukti kita sudah cukup. Sekarang kita cari tahu nama kapalnya."],
  hasil: ["Berarti ini Situs Jepara, kapal dagang dari sekitar delapan ratus tahun lalu!", "Kamu memecahkannya dari sebuah koin dan sebuah mangkuk. Begitulah cara kerja arkeolog sungguhan."],
  mesin: "Sst, dengar. Itu suara mesin kapal!",
  pemburu: [
    "Pemburu harta sudah di atas kita! Mereka menurunkan capit besi untuk mengangkat isinya!",
    "Nenek sudah memanggil kapal patroli. Kita harus melindungi bangkai ini sampai mereka datang.",
    "Pasang empat pelampung tanda di sekelilingnya. Hindari lampu sorotnya!",
  ],
  pelampung: ["Satu pelampung terpasang!", "Dua! Terus, jangan berhenti!", "Tiga! Tinggal satu lagi!"],
  sorot: "Kamu tersorot! Cepat menjauh dari cahayanya!",
  capit: "Capitnya hampir sampai! Cepat!",
  macet: "Capitnya tersangkut tali! Kita masih punya waktu, ayo!",
  patroli: "Itu kapal patroli! Pemburu harta kabur!",
  aman: [
    "Bangkai ini aman sekarang. Isinya milik sejarah, bukan untuk dijual.",
    "Oh ya, botol kaca tadi! Umurnya tidak cocok dengan kapalnya. Ayo kita buka, sepertinya ada kertas di dalamnya.",
  ],
};
export const KAPAL_CALON: { id: IdBangkai; ket: string }[] = [
  { id: "teksing", ket: "Tenggelam tahun 1822, membawa porselen" }, { id: "belitung", ket: "Tenggelam sekitar tahun 830" },
  { id: "jepara", ket: "Tenggelam pada masa Dinasti Song" }, { id: "geldermalsen", ket: "Kapal VOC tahun 1752, bermeriam" },
];
export const BUKTI_ARKEOLOG: Bukti<IdBangkai>[] = [
  { bukti: "Koinnya dicetak sekitar tahun 1130.", tanya: "Kapal mana yang sudah tenggelam sebelum koin itu dibuat?", coret: "belitung", benar: "Tepat! Kapal dari tahun 830 tidak mungkin membawa koin tahun 1130. Coret!" },
  { bukti: "Kita tidak menemukan satu pun meriam.", tanya: "Kapal mana yang seharusnya bermeriam?", coret: "geldermalsen", benar: "Betul! Kapal VOC biasanya membawa meriam. Coret!" },
  { bukti: "Mangkuknya dari masa Dinasti Song.", tanya: "Kapal mana yang baru berlayar ratusan tahun sesudahnya?", coret: "teksing", benar: "Pintar! Tek Sing baru berlayar tahun 1822, jauh sesudah masa itu. Coret!" },
];

// ---------- peta Nenek: satu potong dari tiap ekspedisi ----------
export const PETA_ROBEK = [
  [
    "Kertas ini. Nenek mengenalinya! Ini potongan peta Nenek!",
    "Tiga puluh tahun lalu, pemburu harta mengejar Nenek. Supaya peta ini tidak jatuh ke tangan mereka, Nenek merobeknya jadi empat, lalu menghanyutkannya di dalam botol.",
    "Masih ada tiga potong lagi di luar sana. Mungkin ekspedisi berikutnya membawa kita ke sana.",
  ],
  ["Potongan kedua! Lihat, garisnya mulai tersambung.", "Peta ini bukan menuju emas atau permata. Yang ada di ujungnya jauh lebih berharga. Nenek belum mau memberi tahu, supaya kamu penasaran."],
  ["Potongan ketiga! Garisnya menuju tempat yang tidak ada di peta mana pun.", "Tinggal satu potong lagi, Penyelam. Nenek akan terus mendengarkan radio. Bersiaplah untuk ekspedisi berikutnya!"],
  ["Potongan terakhir! Petanya utuh kembali!", "Ekspedisi Harta Nenek sekarang terbuka. Kapan pun kamu siap, kita berangkat bersama."],
];
export const kataHadiah = (i: InfoEkspedisi) => `Hadiah untukmu! ${i.namaHadiah}. ${i.ketHadiah}`;

/** Semua kalimat yang bisa dibacakan, untuk alat perekam suara. */
export function ucapanEkspedisi(): string[] {
  const kumpul = (x: unknown): string[] => (typeof x === "string" ? [x] : x && typeof x === "object" ? Object.values(x).flatMap(kumpul) : []);
  const { temuan, ...arkeolog } = ARKEOLOG;
  return [...UNDANGAN, BANTUAN, ...kumpul(DETEKTIF), ...kumpul(PENOLONG), ...kumpul(arkeolog), ...Object.values(temuan).map((t) => `${t.nama}. ${t.teks}`), ...PETA_ROBEK.flat(), ...kumpul([MALAM, MONSTER, GUNUNG, HARTA, BOTOL, SURAT, RADIO_LIMA, UNDANG_RADIO]), ...Object.values(RADIO).flatMap((x) => [x.buka, ...x.tengah, x.akhir]),
    ...[...BUKTI_DETEKTIF, ...BUKTI_ARKEOLOG, ...BUKTI_MONSTER].flatMap((b) => [`${b.bukti} ${b.tanya}`, b.benar]), ...Object.values(INFO).map(kataHadiah)];
}
