# Menyambungkan Neon, Google, dan Vercel

Selama `.env.local` belum lengkap, tombol akun dan papan peringkat tidak muncul dan game tetap bisa dimainkan seperti biasa.

**Jangan kirim isi `.env.local` ke siapa pun, termasuk ke chat, dan jangan unggah ke GitHub.** File itu sudah masuk `.gitignore`.

## 1. Neon (database)
1. Buka https://console.neon.tech lalu buat proyek baru. Pilih region Singapore supaya dekat.
2. Tekan **Connect**, lalu salin connection string yang diawali `postgresql://`.
3. Tempel di `.env.local` setelah `DATABASE_URL=`.
4. Buat tabelnya: `npm run db:siap`. Kalau berhasil muncul "Tabel siap: pemain, sesi".

## 2. Google (login)
1. Buka https://console.cloud.google.com, buat proyek, lalu buka **Google Auth Platform**.
2. Isi nama aplikasi dan email kontak. Untuk Audience pilih **External**.
3. Buka **Clients > Create client**, pilih **Web application**.
4. Di **Authorized redirect URIs** masukkan persis: `http://localhost:5178/api/kembali`
5. Salin Client ID dan Client secret ke `.env.local`.
6. Selama status aplikasinya Testing, tambahkan akun Google yang mau mencoba di **Audience > Test users**.

`RAHASIA` sudah terisi otomatis. Simpan salinannya di tempat aman dan jangan pernah diganti setelah ada pemain, karena akun lama tidak akan dikenali lagi.

Matikan server dengan Ctrl+C, jalankan `npm run hp` lagi, lalu buka http://localhost:5178.

## 3. Vercel (supaya bisa dimainkan orang lain)
1. Jalankan `npm run build` sekali, lalu unggah proyek ini ke GitHub, termasuk `api/index.js`.
2. Di https://vercel.com buat proyek dari repositori itu. Kalau folder `selam` ada di dalam repositori, pilih folder itu sebagai Root Directory.
3. Di **Settings > Environment Variables** isi empat nama yang sama seperti di `.env.local`, untuk Production. Nilai `RAHASIA` harus sama kalau databasenya sama.
4. Deploy ulang, lalu tambahkan `https://ALAMAT-GAME/api/kembali` (misalnya `https://kelana-ilmu.vercel.app/api/kembali`) di Authorized redirect URIs milik Google.
5. Setelah dicoba dan aman, tekan **Publish app** di Google Auth Platform > Audience supaya semua orang bisa masuk.

## Kalau ada masalah
- **redirect_uri_mismatch**: alamat di Google harus sama persis, termasuk `http` atau `https` dan `/api/kembali`.
- **Tombol Google tidak muncul di HP lewat alamat 192.168...**: Google menolak login dari alamat seperti itu. Coba login di laptop lewat localhost, atau di HP lewat alamat Vercel.
- **Tombol akun tidak muncul sama sekali**: ada baris `.env.local` yang kosong, atau tabel belum dibuat.

## Sebelum rilis untuk anak
- Isi nama dan kontak pengelola di `privasi.html`. Tempatnya sudah disiapkan, cari tulisan KONTAK PENGELOLA.
- Periksa aturan perlindungan data anak dan syarat Google untuk aplikasi yang dipakai anak.
- Skor dihitung di server, tapi progresnya dikirim dari perangkat pemain. Orang yang paham teknis masih bisa memalsukan progres.
