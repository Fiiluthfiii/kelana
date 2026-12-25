# Kelana Ilmu

Satu game untuk tiga tema: Laut (sudah jadi), Tubuh, dan Antariksa (menyusul). Kunci simpanan, kuki, dan nama folder masih memakai `selam`, nama lamanya, supaya progres pemain tidak hilang.

Game 3D menjelajah laut untuk belajar 108 biota laut, dari terumbu karang sampai palung, dan 36 bangkai kapal serta pesawat bersejarah di perairan Indonesia. Dibuat dengan Three.js, TypeScript, dan Vite. Semua model, tekstur, efek suara, dan musik dibuat lewat kode. Suara pembacanya rekaman Supertonic 3 di `public/suara/`.

    npm install
    npm run dev      # http://localhost:5178
    npm run hp       # buka dari HP di Wi-Fi yang sama, pakai alamat "Network" di baris Wi-Fi
    npm run build    # hasil siap unggah di dist/

## Cara main
| Tombol | Guna |
| --- | --- |
| W A S D | Maju, belok kiri, mundur, belok kanan |
| Panah kiri, kanan | Belok |
| Panah atas atau Spasi, panah bawah atau C | Naik, turun |
| E, atau ketuk hewannya | Pindai |
| G | Antar aku (kapal menyetir sendiri ke arah panah) |
| Shift, F, R, Q | Turbo, pancing cahaya, sonar, ganti lampu |
| J | Jurnal |
| K | Pilih kapal selam |
| X | Ekspedisi (terbuka setelah ikan badut pulang) |

Di HP dan tablet game selalu mendatar. Tuas bulat di kiri untuk maju dan berbelok, tombol Naik dan Turun di kanan untuk kedalaman, dan tombol lainnya ada di layar atau di Menu. Oksigen habis tidak menghapus kemajuan.

## Isi `src/`
- `biota.ts`: data, fakta, dan sumber 108 biota
- `bangkai.ts`: data, cerita, dan sumber 36 bangkai kapal dan pesawat. `ragu` berisi catatan untuk riwayat yang belum pasti
- `letak-bangkai.ts`: letak bangkai, batu besar, dan nama wilayah. Kedalaman bangkai ditulis dalam meter sungguhan, lalu dasar lautnya menyesuaikan
- `permukaan.ts`: ombak, garis busa, dan efek benda di atas air yang dilihat dari dalam laut
- `stik.ts`: stik PS4 dan PS5 untuk menyetir dan memilih di menu (Gamepad API)
- `nelayan.ts`: jukung pemancing di permukaan, tali pancing, dan ikan di dekat umpannya
- `kedalaman.ts`: skala satuan game ke meter. `tepi.ts` dan `pagar.ts`: batas wilayah dan pagar peringatannya
- `puing.ts`, `model-bangkai.ts`: model 3D bangkai. `rakit-bangkai.ts` menyiapkannya di `pekerja-bangkai.ts` (Web Worker), `karam.ts` memasangnya di laut dan membuat badannya padat
- `kabut.ts`: warna air menurut arah pandang dan jarak
- `cerita-ekspedisi.ts`: daftar tujuh ekspedisi, hadiah, peta Nenek, dan naskah Detektif Laut, Tim Penolong, Arkeolog Cilik. `cerita-ekspedisi-2.ts`: naskah Penjelajah Malam, Pemburu Misteri, Tim Siaga, Harta Nenek (terbuka setelah empat potong peta), dan panggilan radio
- `ekspedisi.ts`: menjalankan ekspedisi per bagian dan menyimpannya. `lakon.ts`: alat menulis cerita (tunggu, jeda, pindai, pelacak, aktor hewan). Tiap ekspedisi ada di `ekspedisi-*.ts`, misi pendek yang selalu berganti ada di `panggilan.ts`
- `model-ekspedisi.ts` dan `model-ekspedisi-2.ts`: benda 3D ekspedisi. `ui-ekspedisi.ts`: jendela pilihan, papan tersangka, mangkuk, bisikan, lampu, kabel, pintu rahasia, album, peta, dan hadiah
- `cerita.ts`: 22 tahap cerita, 16 kemampuan, dialog, misi, rantai makanan
- `armada.ts`: enam kapal selam (bentuk, kelebihan, dan nama yang dipakai di dialog)
- `habitat.ts`: tempat tinggal dan jumlah tiap biota
- `bentuk.ts`: alat bikin model 3D dan shader gerak
- `model.ts`, `fauna.ts`: model kapal, benda, dan biota
- `potret.ts`: foto biota untuk jurnal, dibuat saat game dibuka
- `judul.ts`, `hd.ts`: layar judul, material, Nenek Sagara, dan kapal Cakrawala
- `dunia.ts`: dasar laut, air, cahaya, tanaman, partikel
- `game.ts`: kendali keyboard dan mouse, pemindaian, misi, tingkah laku biota
- `layar.ts`: panggung yang selalu mendatar di HP, layar penuh, dan letak sentuhan
- `pipa.ts`: langkah gambar akhir (anti-alias, pendar cahaya, penajam). Tangga ketajamannya ada di `main.ts`
- `ringan.ts`: versi ringan tiap model untuk dilihat dari jauh
- `ui.ts`, `style.css`: tampilan, tuas dan tombol sentuh, jurnal, kartu biota. Ukuran memakai cqw/cqh, bukan vw/vh
- `suara.ts`, `musik.ts`: efek suara dan musik tiap zona
- `progres.ts`: simpanan di perangkat, termasuk pemindahan dari versi lama
- `akun.ts`, `papan.ts`: login, menyamakan progres dengan server, dan papan peringkat
- `privasi.css`, `privasi.ts`, `gambar/`: gaya, animasi GSAP, dan gambar halaman `privasi.html`. Gambarnya dipotret dari game
- `kapal-privasi.ts`: kapal selam 3D di halaman privasi yang menyelam dan naik mengikuti guliran. Latar tanpa kapal dan ukuran kameranya dibuat dengan `uji/latar.js`
- `skor.ts`, `nama.ts`: hitungan skor dan nama panggilan, dipakai game dan server

## Akun dan papan peringkat
Login Google dan database Neon bersifat pilihan. Cara menyambungkannya ada di [SAMBUNGKAN.md](SAMBUNGKAN.md).
- `server/`: server akun dan tabel database. Saat dev dijalankan oleh Vite di alamat `/api/`
- `api/index.js`: hasil bungkusan `server/` untuk Vercel, dibuat oleh `npm run build`. Jangan diedit

## Uji (mode dev)
- `npm run uji:server`: menguji login, progres, dan peringkat tanpa Neon dan Google sungguhan
- `uji/pilot.js`: `main()` memainkan cerita sampai tamat, `lengkapi()` mencari 108 biota, `sejarah()` mendatangi 36 bangkai. Panggil `amankan()` dulu supaya simpanan di browser tidak tertimpa
- `uji/pilot.js`: `ekspedisi("detektif")` memainkan satu ekspedisi sampai tamat (`"radio"` untuk satu panggilan radio), `sampai(id, bagian, syarat)` berhenti di adegan tertentu, `jendela("coret")` membuka satu jendela
- `uji/galeri.html`: lembar foto semua model
- `uji/kedalaman.js`: `ukurBangkai()` mencocokkan kedalaman tiap bangkai dengan catatan
- `uji/laju.js`: `laju()` mengukur FPS di tiga zona. Kirim `LUAR` untuk wilayah bangkai
- `uji/jelajah.js`: melihat laut dari titik mana saja tanpa menyimpan
- `uji/bangkai.html`: lembar semua bangkai. `uji/foto-bangkai.html` membuat foto jurnal di `public/bangkai`
- `uji/gpu.js`: `gpu()` mengukur waktu gambar per bingkai

## Suara pembaca
Rekaman dibuat di laptop dengan [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), suara F2. Lisensinya meminta keterangan bahwa suaranya buatan komputer, dan itu ada di jendela Cara main.
- Kartu penemuan langsung dibacakan begitu terbuka. Percakapan radio juga, dan bisa dimatikan lewat tombol di kotaknya
- Kalau teks yang dibacakan berubah, rekaman barunya harus dibuat: `node uji/rekam.mjs <folder alat> semua F2`. Yang sudah ada dilewati. Tanpa rekaman, game memakai suara bawaan perangkat
- `<folder alat>` ada di luar proyek, berisi `model/` dari halaman di atas dan `node_modules/onnxruntime-node`. Perlu ffmpeg
- Ejaan nama asing dan angka diatur di `uji/ucapan.mjs`. Untuk memperbaiki satu bacaan, ubah ejaannya, hapus rekamannya, lalu rekam lagi

## Catatan
Kedalaman dipadatkan (450 satuan dunia = 8.200 m) dan ukuran biota tidak sesuai skala asli. Penempatan mengikuti zona di katalog, jadi ada biota yang aslinya juga hidup di zona lain. Letak bangkai di peta game juga tidak sesuai peta asli. Minta guru atau ahli biologi dan sejarah meninjau fakta sebelum rilis.
