# Kelana Laut

Game pertama dari seri Kelana. Kunci simpanan, kuki, dan nama folder masih memakai `selam`, nama lamanya, supaya progres pemain tidak hilang.

Game 3D menjelajah laut untuk belajar 108 biota laut, dari terumbu karang sampai palung. Dibuat dengan Three.js, TypeScript, dan Vite. Semua model, tekstur, suara, dan musik dibuat lewat kode.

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

Di HP dan tablet game selalu mendatar. Tuas bulat di kiri untuk maju dan berbelok, tombol Naik dan Turun di kanan untuk kedalaman, dan tombol lainnya ada di layar atau di Menu. Oksigen habis tidak menghapus kemajuan.

## Isi `src/`
- `biota.ts`: data, fakta, dan sumber 108 biota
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
- `uji/pilot.js`: `main()` memainkan cerita sampai tamat, `lengkapi()` mencari 108 halaman
- `uji/galeri.html`: lembar foto semua model
- `uji/laju.js`: `laju()` mengukur FPS di tiga zona
- `uji/gpu.js`: `gpu()` mengukur waktu gambar per bingkai

## Catatan
Kedalaman dipadatkan (450 satuan dunia = 8.200 m) dan ukuran biota tidak sesuai skala asli. Penempatan mengikuti zona di katalog, jadi ada biota yang aslinya juga hidup di zona lain. Minta guru atau ahli biologi meninjau fakta sebelum rilis.
