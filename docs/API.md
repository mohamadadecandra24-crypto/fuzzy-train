# DOLAN REST API

API menggunakan Express + MySQL. Endpoint REST baru menggunakan bentuk respons:

```json
{ "data": {}, "pesan": "..." }
```

Jika gagal, respons berbentuk `{ "data": null, "pesan": "..." }`. Endpoint lama `/api/game/*` dipertahankan agar frontend yang sudah ada tetap kompatibel; bentuk respons endpoint lama belum memakai pembungkus `data`.

## Menjalankan database

1. Jalankan `sql/00_database.sql`, `sql/01_buat_tabel.sql`, dan `sql/02_data_awal.sql`. Skrip pertama hanya membuat database; user database dibuat melalui pengaturan server/penyedia cloud, bukan kredensial bawaan di SQL.
2. Jalankan `sql/03_api_web.sql` untuk menambahkan tabel API guru, kelas, siswa, kuis, latihan, dan laporan.
3. Jalankan `sql/04_kode_login_siswa.sql` untuk menambahkan kode login siswa sekali pakai.
4. Salin `dolan-game-2455202047/backend/.env.example` menjadi `.env`, lalu sesuaikan koneksi MySQL dan isi `JWT_SECRET` dengan nilai acak minimal 32 karakter.
5. Jalankan backend dengan `npm install` lalu `npm run dev`.

Database default pada `.env.example` adalah `dolan_game`. Jangan commit file `.env`.

## Autentikasi

### `POST /api/auth/setup`

Membuat akun guru pertama kali. Endpoint hanya bisa digunakan saat tabel `guru` masih kosong; kata sandi minimal 12 karakter. Setelah akun dibuat, endpoint ini menolak pembuatan akun kedua.

```json
{
  "nama": "Nama Guru",
  "email": "guru@sekolah.sch.id",
  "password": "kata-sandi-minimal-12",
  "mataPelajaran": "Matematika",
  "sekolah": "SMA Contoh"
}
```

### `POST /api/auth/login`

Body: `{ "email": "guru@sekolah.sch.id", "password": "..." }`. Respons mengembalikan profil guru dan token Bearer yang berlaku 8 jam.

Endpoint bertanda 🔒 memerlukan header:

```http
Authorization: Bearer <token>
```

## Smartboard di browser

Buka `/#/smartboard` pada URL frontend untuk masuk atau membuat akun guru pertama. Setelah login, halaman smartboard memuat sesi dan kelas akun melalui API MySQL. Tombol **Buka di layar** membuka Arena Smartboard untuk sesi tersebut; game yang dapat dimainkan saat ini adalah Rebut Sawah/Territory Grid.

Sesi perlu dibuat pada backend melalui `POST /api/sesi` agar tampil di daftar smartboard. Data sesi demo atau yang hanya tersimpan di `localStorage` pada halaman guru tidak otomatis muncul pada daftar API.

## Endpoint guru

| Method | URL | Akses | Keterangan |
|---|---|---|---|
| GET | `/api/auth/profil` | 🔒 | Profil guru yang masuk |
| POST | `/api/auth/pairing` | 🔒 | Daftarkan smartboard dengan `nama` dan `kodePairing` |
| GET | `/api/smartboard` | 🔒 | Daftar smartboard guru |
| DELETE | `/api/smartboard/:id` | 🔒 | Putuskan smartboard |
| GET / POST | `/api/kuis` | 🔒 | Daftar / membuat kuis |
| GET / PUT / DELETE | `/api/kuis/:id` | 🔒 | Detail / ubah / hapus kuis |
| GET | `/api/soal?kuisId=:id` | 🔒 | Daftar soal milik guru; filter kuis opsional |
| POST | `/api/soal` | 🔒 | Tambah soal ke kuis |
| PUT / DELETE | `/api/soal/:id` | 🔒 | Ubah / hapus soal |
| GET / POST | `/api/kelas` | 🔒 | Daftar / membuat kelas |
| PUT / DELETE | `/api/kelas/:id` | 🔒 | Ubah / hapus kelas |
| GET / POST | `/api/kelas/:id/siswa` | 🔒 | Daftar / tambah siswa pada kelas |
| POST | `/api/kelas/:id/siswa/:siswaId/kode-login` | 🔒 | Buat kode login siswa sekali pakai, berlaku 60 detik |
| PUT / DELETE | `/api/siswa/:id` | 🔒 | Ubah / hapus siswa |
| GET / POST | `/api/sesi` | 🔒 | Daftar / membuat sesi |
| PUT / DELETE | `/api/sesi/:id` | 🔒 | Ubah / hapus sesi |
| GET | `/api/laporan/kelas/:id` | 🔒 | Akurasi jawaban per level Bloom |

### Contoh pembuatan kuis

```json
{
  "judul": "Barisan dan deret",
  "mataPelajaran": "Matematika",
  "bab": "Bab 3",
  "kelasSasaran": "XI",
  "status": "draf"
}
```

### Contoh pembuatan soal

```json
{
  "kuisId": 1,
  "tipe": "pilihan_ganda",
  "teks": "Berapakah 2 + 2?",
  "opsi": [
    { "huruf": "A", "teks": "3", "kunci": false },
    { "huruf": "B", "teks": "4", "kunci": true },
    { "huruf": "C", "teks": "5", "kunci": false },
    { "huruf": "D", "teks": "6", "kunci": false }
  ],
  "bloom": "C1",
  "kesulitan": "mudah",
  "durasiDetik": 30,
  "pembahasan": "Dua ditambah dua sama dengan empat."
}
```

Tipe soal yang diterima: `pilihan_ganda`, `benar_salah`, `isian`. Penyimpanan saat ini menggunakan struktur pilihan A-D pada tabel `bank_soal`; tipe/Bloom/kesulitan/pembahasan disimpan terpisah di `metadata_soal`.

Untuk `benar_salah`, kirim dua opsi berlabel A dan B. Untuk `isian`, kirim `jawabanBenar` sebagai teks; kunci jawaban tidak dikirim kepada siswa saat latihan dimulai.

### Contoh kelas dan siswa

```json
{ "nama": "XI IPA 2", "tahunAjaran": "2026/2027 · Ganjil" }
```

Kode tim default siswa menggunakan `A` Komering, `B` Ogan, `C` Lematang, atau `D` Musi.

### Contoh pembuatan sesi

```json
{
  "kuisId": 1,
  "kelasId": 1,
  "nama": "Latihan Barisan",
  "template": "rebut_sawah",
  "mode": "latihan"
}
```

Sesi memakai soal yang terhubung ke kuis terpilih dan mengembalikan `kodeRoom`. Backend saat ini hanya mendukung template `rebut_sawah` dan soal pilihan ganda untuk sesi arena; `speed_clash` belum tersedia. Jadwal masa depan membuat sesi berstatus `menunggu`. Sesi yang mempunyai riwayat jawaban tidak dapat dihapus. Kuis yang sudah digunakan sesi juga tidak dapat dihapus.

## Endpoint aplikasi siswa

Halaman siswa dapat dibuka di `/#/siswa` pada domain frontend.

### `POST /api/mobile/masuk`

Untuk cara masuk dengan kode sementara, body: `{ "kodeRedeem": "123456", "nama": "Nama siswa" }`. Guru menerbitkan kode dari dashboard smartboard; kode hanya berlaku 60 detik, hanya dapat digunakan sekali, dan disimpan sebagai hash di database.

Login lama `{ "kodeKelas": "KLS-...", "nis": "..." }` tetap didukung agar klien sebelumnya tidak rusak.

### Endpoint bertanda 🔑

Memerlukan `Authorization: Bearer <token-siswa>`.

| Method | URL | Keterangan |
|---|---|---|
| GET | `/api/mobile/beranda` | Sesi aktif, statistik jawaban, dan latihan terakhir |
| POST | `/api/mobile/sesi/gabung` | Gabung sesi dengan `{ "kodeRoom": "..." }` |
| GET | `/api/mobile/latihan` | Kuis berstatus siap milik guru kelas |
| POST | `/api/mobile/latihan/:kuisId/mulai` | Mulai percobaan; soal dikirim tanpa kunci |
| POST | `/api/mobile/latihan/percobaan/:id/jawab` | Body `soalId`, `opsi` (pilihan) atau `jawaban` (isian), `waktuMs`, `yakin` (`ragu/cukup/yakin`) |
| GET | `/api/mobile/latihan/percobaan/:id/hasil` | Skor, akurasi Bloom, dan soal salah setelah latihan selesai |
| GET | `/api/mobile/peringkat?periode=minggu` | Peringkat siswa berdasarkan skor latihan |

Kunci jawaban untuk latihan diperiksa di server dan tidak dikirim saat soal dimulai. Respons pengiriman jawaban menyertakan status benar/salah dan poin yang diperoleh tanpa mengirim kunci. Laporan kelas menggabungkan jawaban latihan dan sesi arena. Token siswa berlaku 30 hari.

## Deployment Vercel

Frontend dan backend membutuhkan dua project Vercel dari repository yang sama:

- Frontend: Root Directory `dolan-game-2455202047/frontend`, build command `npm run build`, output directory `dist`, environment variable `VITE_API_URL=https://<domain-backend>`.
- Backend: Root Directory `dolan-game-2455202047/backend`; entrypoint Express Vercel adalah `src/server.js`. Set `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME=dolan_game`, `JWT_SECRET`, dan `CORS_ORIGIN=https://<domain-frontend>` pada Environment Variables project. `MYSQL_PUBLIC_URL` atau `DATABASE_URL` juga didukung. Koneksi ke hostname `*.tidbcloud.com` otomatis memakai TLS; set `DB_SSL=true` untuk host lain yang mewajibkan TLS. TLS memakai verifikasi sertifikat, dan `DB_SSL_CA` dapat diisi dengan sertifikat CA PEM jika koneksi memerlukannya.

TiDB Cloud Free dapat dipertimbangkan sebagai database MySQL-compatible. Periksa batas storage/kuota dan syarat paket yang tampil saat mendaftar; jangan pilih paket berbayar atau masukkan metode pembayaran jika ingin menghindari tagihan. Kompatibilitas TiDB dengan semua fitur MySQL belum diuji untuk aplikasi ini, jadi jalankan migrasi `00`–`04` dan uji endpoint sebelum dipakai. Isi koneksi database hanya di Environment Variables Vercel, jangan di repository atau chat. Nilai `localhost` pada `.env.example` hanya untuk pengembangan lokal.

## Endpoint game lama

Endpoint berikut tetap tersedia untuk implementasi arena yang sudah ada:

- `GET/POST /api/game/soal`, `DELETE /api/game/soal/:id`
- `GET/POST /api/game/sesi`, `GET /api/game/sesi/:pinOrId`
- `POST /api/game/sesi/:id/buka-petak`
- `POST /api/game/sesi/:id/ganti-giliran`
- `POST /api/game/sesi/:id/tutup-soal`
- `POST /api/game/sesi/:id/reset-arena`
- `POST /api/game/gabung`, `POST /api/game/jawab`
- `GET /api/game/peserta/:id/riwayat`

## Realtime

Kontrak event yang direncanakan ada di [EVENTS.md](./EVENTS.md). Socket.io belum dipasang di backend ini; alur arena saat ini menggunakan REST polling/request.
