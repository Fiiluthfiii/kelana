// Naskah empat ekspedisi lanjutan dan panggilan radio. Ikut dipakai server dan alat perekam suara, jadi jangan menyentuh DOM di sini.
import type { Bukti } from "./cerita-ekspedisi.js";

// ---------- 4. Penjelajah Malam ----------
export const MALAM = {
  buka: [
    "Penyelam, Nenek butuh bantuanmu malam ini. Besok pagi ada pameran foto laut untuk anak-anak di rumah sakit.",
    "Mereka belum pernah melihat laut malam. Albumnya masih kosong, dan waktu kita hanya sampai fajar!",
    "Lihat, airnya mulai menyala. Itu plankton, makhluk mungil yang bercahaya kalau tersentuh. Ikuti jejak cahayanya!",
  ],
  jejak: ["Indah sekali! Airnya menyala setiap kali kamu lewat.", "Terus! Cahayanya menuju rumah para hewan malam."],
  senyap: [
    "Hewan malam pemalu sekali. Kalau mesinmu berisik, mereka langsung bersembunyi.",
    "Dekati pelan-pelan. Kalau lingkarannya menyala, tekan tombol Foto!",
  ],
  kaget: "Dia kaget! Tunggu sebentar, lalu dekati lagi lebih pelan.",
  foto: {
    mandarin: "Dapat! Ikan mandarin keluar saat senja untuk menari bersama pasangannya.",
    kudalaut: "Dapat! Kuda laut melilitkan ekornya supaya tidak hanyut waktu beristirahat.",
    kakatua: "Dapat! Ikan kakatua ini tidur di dalam selimut lendir buatannya sendiri.",
  } as Record<"mandarin" | "kudalaut" | "kakatua", string>,
  gua: [
    "Di depan ada gua, dan penjaganya seekor hiu perawat. Siang hari dia malas, tapi malam hari dia rajin berburu.",
    "Kita main patung! Waktu tandanya merah, kamu harus diam. Waktu tandanya hijau, maju lagi.",
  ],
  diam: "Diam! Dia melihat ke sini!",
  maju: "Sekarang! Maju pelan-pelan!",
  ketahuan: "Ups, kamu bergerak! Dia datang memeriksa. Diam dulu, ya.",
  dekatHiu: "Kamu sampai di depannya! Cepat, tekan Foto!",
  fotoHiu: ["Foto yang berani sekali! Hiu perawat ternyata tenang, asal kita tidak mengganggunya."],
  manta: [
    "Di tempat ini pari manta suka makan malam. Nyalakan lampu besarmu!",
    "Cahaya mengundang plankton, dan plankton mengundang manta. Tunggu sampai dia lewat di dekatmu, lalu tekan Foto!",
  ],
  datang: ["Itu dia! Siap-siap!", "Dia berputar lagi! Tunggu dulu.", "Dua manta sekaligus! Jangan sampai terlewat!"],
  cepat: "Terlalu cepat! Tunggu sampai dia dekat.",
  lewat: "Dia sudah lewat. Tenang, dia pasti kembali.",
  dapat: ["Bagus! Satu foto lagi untuk album.", "Wah, perutnya kelihatan jelas! Satu lagi!", "Sempurna! Itu foto terbaik malam ini!"],
  fajar: [
    "Langit mulai terang! Kita harus sampai di perkemahan sebelum fajar.",
    "Ikuti lingkaran cahaya. Setiap lingkaran membuat kapalmu melaju lebih kencang!",
  ],
  sedikit: "Sedikit lagi! Mataharinya hampir muncul!",
  sampai: ["Kita sampai tepat waktu! Ayo, lihat albummu."],
  pameran: [
    "Anak-anak senang sekali! Ada yang bilang, laut malam lebih indah daripada kembang api.",
    "Lalu ada yang bertanya, siapa yang memotret semua ini? Nenek jawab, seorang penyelam yang sangat sabar.",
  ],
};

// ---------- 5. Pemburu Misteri ----------
export const MONSTER = {
  buka: [
    "Para nelayan ketakutan! Katanya ada monster di teluk sebelah barat.",
    "Matanya dua, menyala di kegelapan, dan suaranya menggeram. Tidak ada yang berani melaut lagi.",
    "Nenek tidak percaya monster. Tapi pasti ada sesuatu di sana. Berani menyelidikinya bersama Nenek?",
  ],
  geram: "Kamu dengar geraman itu? Ikuti arah suaranya.",
  lihat: "Itu! Dua mata menyala! Dia melihat kita!",
  hilang: ["Dia menghilang ke dalam gelap. Jantung Nenek sampai berdebar.", "Tapi dia meninggalkan jejak di pasir. Ayo kita periksa."],
  jejak: [
    "Dua garis lurus yang sejajar. Tidak ada hewan yang jejaknya serapi ini.",
    "Sebuah baut! Monster macam apa yang kehilangan baut?",
    "Ada goresan cat kuning di batu ini. Aneh, monster kok dicat?",
  ],
  papan: ["Kita punya tiga bukti. Sekarang coret yang tidak cocok. Siapa sebenarnya monster itu?"],
  hasil: [
    "Jadi monsternya sebuah robot! Nenek ingat sekarang. Itu Kiko, robot peneliti yang hilang dua tahun lalu!",
    "Geraman itu suara mesinnya yang rusak. Kasihan, dia pasti tersesat dan ketakutan.",
  ],
  kabut: ["Kiko bersembunyi di balik kabut pasir. Dia takut pada kapal besar.", "Cari dua matanya yang menyala, lalu dekati pelan-pelan."],
  mundur: ["Dia mundur! Jangan menyerah, cari matanya lagi.", "Dia pindah lagi. Sepertinya dia mulai penasaran kepadamu."],
  lampu: ["Dia berhenti! Lihat, lampunya berkedip. Itu caranya berbicara.", "Tiru urutan cahayanya, supaya dia tahu kita teman."],
  percaya: ["Matanya jadi hijau! Dia percaya kepadamu!", "Tunggu, suaranya makin pelan. Baterainya hampir habis, dan kakinya terjepit batu!"],
  tarik: ["Talinya sudah terkait. Tekan Tarik waktu lingkarannya menyala, dan batunya akan terlepas."],
  licin: "Talinya licin. Tunggu lingkarannya menyala, ya.",
  longsor: "Awas, tanahnya bergetar! Batunya bisa longsor lagi, cepat!",
  lepas: ["Satu batu lepas!", "Dua! Tinggal satu lagi!"],
  padam: ["Dia bebas! Tapi matanya padam. Kiko? Kiko, bertahanlah!", "Sambungkan listrik dari kapalmu ke baterainya. Cepat, masih ada harapan!"],
  kabel: "Putar tiap kabel sampai listriknya mengalir ke Kiko.",
  hidup: ["Matanya menyala lagi! Halo, Kiko! Selamat datang kembali!"],
  hutan: ["Kiko ingat jalan pulang. Tapi jalannya melewati hutan ubur-ubur!", "Ikuti cahaya Kiko, dan cari celah di antara ubur-uburnya."],
  sengat: "Aduh, tersengat! Mundur sedikit, lalu cari celahnya.",
  pintar: "Kiko menunggu dan menerangi jalan untukmu. Pintar sekali!",
  akhir: [
    "Kita keluar! Para nelayan sudah menunggu di atas.",
    "Mereka malu sekali. Monster yang ditakuti ternyata robot kecil yang kesepian.",
    "Sesuatu yang belum kita kenal memang sering terlihat menakutkan. Karena itu, cari tahu dulu!",
    "Kiko tidak mau berpisah denganmu. Mulai sekarang, dia ikut di kapalmu!",
  ],
};
export type IdTersangkaMonster = "hiuputih" | "cumiraksasa" | "penyu" | "robot";
export const TERSANGKA_MONSTER: { id: IdTersangkaMonster; nama: string; ket: string }[] = [
  { id: "hiuputih", nama: "Hiu Putih Besar", ket: "Selalu berenang, tidak pernah merayap di pasir" }, { id: "cumiraksasa", nama: "Cumi-cumi Raksasa", ket: "Badannya lunak, tidak punya baut" },
  { id: "robot", nama: "Robot Penjelajah", ket: "Beroda rantai, dicat kuning" }, { id: "penyu", nama: "Penyu Hijau", ket: "Merayap dengan sirip, tempurungnya tidak dicat" },
];
export const BUKTI_MONSTER: Bukti<IdTersangkaMonster>[] = [
  { bukti: "Ada jejak panjang di atas pasir.", tanya: "Siapa yang selalu berenang dan tidak merayap di pasir?", coret: "hiuputih", benar: "Betul! Hiu putih terus berenang. Coret!" },
  { bukti: "Ada baut yang lepas dari badannya.", tanya: "Siapa yang badannya lunak?", coret: "cumiraksasa", benar: "Tepat! Badan cumi-cumi lunak, tidak ada bautnya. Coret!" },
  { bukti: "Ada goresan cat kuning di batu.", tanya: "Siapa yang tempurungnya tidak dicat?", coret: "penyu", benar: "Pintar! Tempurung penyu tidak memakai cat. Coret!" },
];

// ---------- 6. Tim Siaga ----------
export const GUNUNG = {
  buka: [
    "Perhatian, Penyelam! Alat Nenek mencatat getaran aneh dari dasar laut.",
    "Ada gunung api bawah laut yang mulai bangun. Kita harus tahu seberapa besar bahayanya.",
    "Pasang tiga alat ukur di sekeliling gunung itu. Hati-hati kalau tanahnya berguncang!",
  ],
  alat: ["Alat pertama menyala!", "Alat kedua menyala! Getarannya makin kuat."],
  gempa: "Gempa! Kapalmu terguncang!",
  hasil: [
    "Jarumnya bergerak kencang sekali. Gunung ini akan segera meletus!",
    "Laut Indonesia menyembunyikan banyak gunung api. Salah satunya Kawio Barat, yang tingginya lebih dari tiga ribu meter dari dasar laut!",
  ],
  ungsi: [
    "Masih banyak hewan di kaki gunung! Kita harus membawa mereka pergi.",
    "Dekati mereka, lalu tekan tombol Panggil. Mereka akan mengikuti cahaya kapalmu.",
    "Antar semuanya ke gerbang aman. Jangan terlalu cepat, nanti ada yang tertinggal.",
  ],
  ikut: ["Penyu-penyu itu mengikutimu!", "Ikan kupu-kupu ikut! Lihat, mereka berbaris!", "Induk dugong juga ikut! Dia lambat, jadi tunggu dia."],
  antar: "Semua sudah ikut. Antar mereka ke gerbang aman!",
  tertinggal: "Ada yang tertinggal! Tunggu dulu.",
  kurang: ["Semua selamat! Eh, tunggu. Induk dugong gelisah sekali.", "Anaknya tidak ada! Anak dugong itu pasti masih di kaki gunung!"],
  meletus: ["Gunungnya meletus! Tapi kita tidak akan meninggalkan si kecil.", "Batu panas berjatuhan! Kalau ada lingkaran merah di dekatmu, cepat menyingkir!"],
  kena: "Nyaris! Kapalmu kuat, ayo terus!",
  separuh: "Separuh jalan! Jangan berhenti!",
  ketemu: ["Itu dia, bersembunyi di balik batu! Dia gemetar ketakutan.", "Tekan Panggil, supaya dia tahu kamu datang menolong."],
  lava: ["Lavanya mengalir ke sini! Bawa si kecil pergi, sekarang!", "Lewati lingkaran cahaya supaya kapalmu melaju. Jangan menoleh ke belakang!"],
  panas: "Panasnya terasa sampai sini! Lebih cepat!",
  celah: "Sedikit lagi! Itu gerbangnya!",
  lolos: ["Kalian selamat! Lavanya berhenti, karena air laut mendinginkannya jadi batu.", "Lihat, anak dugong langsung menempel pada induknya. Kerja bagus, Penyelam!"],
  tenang: ["Gunungnya sudah tenang. Ayo kita lihat apa yang berubah.", "Periksa tiga hal baru di kaki gunung."],
  baru: [
    "Lava yang dingin di laut berbentuk seperti bantal. Batu ini baru berumur satu hari!",
    "Lihat, sudah ada ikan kecil yang mencari rumah di celahnya.",
    "Air hangat keluar dari retakan ini. Makhluk mungil suka tinggal di tempat seperti ini.",
  ],
  akhir: [
    "Anak Krakatau juga lahir dari dasar laut, lalu tumbuh sampai menjadi pulau.",
    "Gunung api bisa berbahaya, tapi juga membuat tempat hidup baru. Hari ini kamu siaga, dan semua selamat!",
  ],
};

// ---------- 7. Harta Nenek ----------
export const HARTA = {
  buka: ["Petanya sudah utuh! Tiga puluh tahun Nenek menunggu hari ini.", "Dulu Nenek menyembunyikan tiga tanda untuk menemukan jalannya. Dengarkan petunjuknya baik-baik."],
  tanda: [
    "Tanda pertama ada di batu besar yang berlubang di tengahnya, seperti pintu raksasa.",
    "Tanda kedua ada di batu yang tinggi menjulang, seperti menara.",
    "Tanda ketiga dijaga kapal tua yang membawa puluhan ribu mangkuk. Orang menyebutnya kapal karam Belitung.",
  ],
  simbol: ["Tandanya gambar bintang. Ingat, ya!", "Gambar penyu! Ingat urutannya, bintang lalu penyu.", "Gambar bulan! Sekarang kamu punya ketiganya."],
  pintu: ["Di sini petanya berakhir. Tapi yang ada hanya dinding batu.", "Ini pintu rahasia buatan Nenek! Ia hanya terbuka untuk orang yang tahu urutan tandanya."],
  kunci: "Tekan tiga gambar, sesuai urutan yang kamu temukan.",
  terbuka: ["Pintunya terbuka! Tapi dengar, ada suara mesin di belakang kita.", "Pemburu harta! Mereka mengikuti kita dari tadi. Jangan sampai mereka tahu tempat ini!"],
  kejar: ["Pancing mereka menjauh dari pintu! Ikuti lingkaran cahaya secepat mungkin.", "Kalau mereka menembakkan jaring, tunggu sampai dekat, lalu tekan Gelembung!"],
  jaring: "Awas, jaring! Siap-siap!",
  belum: "Belum! Tunggu lebih dekat.",
  tangkis: ["Meleset! Terus maju!", "Jaringnya terpental! Hebat!", "Jaringnya berbalik ke arah mereka!"],
  terjaring: "Kapalmu tersangkut! Tenang, talinya mulai lepas. Mereka menembak lagi!",
  tertangkap: ["Baling-baling mereka tersangkut jaringnya sendiri! Kapal patroli langsung datang menjemput.", "Kali ini mereka tidak akan kembali. Ayo, hartanya menunggu!"],
  taman: [
    "Selamat datang di Taman Rahasia. Indah, ya? Tapi lihat, tiga batunya masih kosong.",
    "Kita datang di malam yang tepat! Hanya beberapa malam dalam setahun, setelah bulan purnama, karang melepaskan telurnya bersama-sama.",
    "Itu dia, mulai! Tangkap butir-butir cahayanya dengan berenang melewatinya.",
  ],
  penuh: "Sudah penuh! Bawa ke batu yang kosong, lalu tebarkan.",
  tumbuh: ["Menempel! Nanti telur itu menjadi larva, lalu tumbuh jadi karang baru.", "Batu kedua beres! Satu batu lagi!"],
  beres: ["Semua batu sudah terisi. Kamu baru saja menanam terumbu masa depan!"],
  peti: ["Sekarang bukalah peti tua di tengah taman. Itulah harta yang Nenek sembunyikan."],
  isi: [
    "Bukan emas, kan? Isinya bibit karang, dan selembar foto lama.",
    "Tiga puluh tahun lalu tempat ini hancur karena bom ikan. Nenek menanam karangnya lagi, satu per satu, setiap hari.",
    "Nenek menyembunyikannya sampai ada penjaga baru yang bisa dipercaya. Penyelam, penjaga itu kamu!",
  ],
  tanam: "Tanam bibit terakhir di tengah taman.",
  akhir: ["Lihat, seluruh taman menyala untukmu!", "Harta yang paling berharga adalah laut yang hidup. Terima kasih, Penjaga Laut."],
};

/** Botol yang datang sendiri, untuk ekspedisi yang ceritanya tidak menemukan botol. */
export const BOTOL = ["Eh, lihat! Ada botol kaca terapung di dekat kapalmu. Di dalamnya ada kertas tergulung!"];
/** Isi botol kalau petanya sudah lengkap. */
export const SURAT = ["Kali ini isinya bukan potongan peta. Ini surat lama untuk Nenek, dari sahabatnya sesama penyelam.", "Tulisannya, jagalah laut, maka laut akan menjagamu. Nenek simpan baik-baik, ya."];

// ---------- panggilan radio ----------
export const JENIS_RADIO = ["tebak", "sampah", "balap", "anak", "paket", "karang"] as const;
export type JenisRadio = (typeof JENIS_RADIO)[number];
export const RADIO: Record<JenisRadio, { judul: string; buka: string; tengah: string[]; akhir: string }> = {
  tebak: { judul: "Siapa Aku?", buka: "Halo, di sini pos radio! Nenek mau main tebak-tebakan. Dengarkan cirinya, lalu pindai hewannya.", tengah: ["Tepat sekali!", "Betul! Matamu jeli!", "Bukan yang itu. Dengarkan cirinya lagi, ya."], akhir: "Semua tebakanmu benar! Kamu makin kenal penghuni laut." },
  sampah: { judul: "Pasukan Bersih", buka: "Halo, arus membawa banyak sampah ke sini! Kumpulkan semuanya sebelum dimakan penyu.", tengah: ["Separuh sudah bersih! Terus!"], akhir: "Bersih! Penyu sering mengira plastik sebagai ubur-ubur. Terima kasih, ya!" },
  balap: { judul: "Balap Lumba-lumba", buka: "Halo, seekor lumba-lumba menantangmu balapan! Lewati semua lingkaran secepat mungkin.", tengah: ["Dia menyusulmu! Lebih cepat!"], akhir: "Garis akhir! Lumba-lumba itu melompat kegirangan!" },
  anak: { judul: "Anak yang Hilang", buka: "Halo, ada anak lumba-lumba terpisah dari kawanannya! Ikuti suaranya.", tengah: ["Itu dia! Antar dia ke kawanannya, jangan terlalu cepat."], akhir: "Mereka berkumpul lagi! Anak lumba-lumba itu berputar-putar senang sekali." },
  paket: { judul: "Kiriman Penting", buka: "Halo, paket obat untuk pulau kecil jatuh ke laut! Cari dengan alat pelacakmu.", tengah: ["Ketemu! Sekarang antar ke pelampung merah."], akhir: "Paketnya sampai! Orang-orang di pulau sangat berterima kasih." },
  karang: { judul: "Tukang Kebun Laut", buka: "Halo, ada karang yang patah terkena jangkar! Tanam lagi lima bibit di sini.", tengah: ["Bagus! Beberapa bibit lagi."], akhir: "Kebunnya cantik sekali! Karang tumbuh pelan, jadi kita harus sabar menjaganya." },
};
export const RADIO_LIMA = "Lima panggilan lagi selesai! Nenek bangga sekali kepadamu.";
export const UNDANG_RADIO = "Oh ya, sekarang ada tombol Panggilan Radio di halaman Ekspedisi. Misinya pendek, dan selalu berganti!";
