# Dokumentasi REST API DOLAN

Format respons selalu sama:
- Berhasil: `{ "data": ..., "pesan": "..." }`
- Gagal: `{ "data": null, "pesan": "..." }`

## Warna Tim (Wajib Sama Web & Mobile)
- **A (Komering)**: `bg: #A5B4FC`, `fg: #1E1B4B`
- **B (Ogan)**: `bg: #FDBA74`, `fg: #431407`
- **C (Lematang)**: `bg: #5EEAD4`, `fg: #042F2E`
- **D (Musi)**: `bg: #F9A8D4`, `fg: #500724`

## Endpoint Guru (`/api`)
- `POST /api/auth/login` — Login guru, mengembalikan token
- `POST /api/auth/pairing` 🔒 — Menghubungkan smartboard dengan kode pairing
- `GET /api/kuis` 🔒 — Daftar kuis milik guru
- `POST /api/kuis` 🔒 — Membuat kuis
- `GET /api/kuis/:id` 🔒 — Detail kuis + semua soalnya
- `PUT /api/kuis/:id` 🔒 — Mengubah kuis
- `DELETE /api/kuis/:id` 🔒 — Menghapus kuis
- `POST /api/soal` 🔒 — Menambah soal ke kuis
- `PUT /api/soal/:id` 🔒 — Mengubah soal
- `DELETE /api/soal/:id` 🔒 — Menghapus soal
- `GET /api/kelas` 🔒 — Daftar kelas guru
- `POST /api/kelas` 🔒 — Membuat kelas
- `PUT / DELETE /api/kelas/:id` 🔒 — Mengubah / menghapus kelas
- `GET /api/kelas/:id/siswa` 🔒 — Daftar siswa satu kelas
- `POST /api/kelas/:id/siswa` 🔒 — Menambah siswa
- `PUT / DELETE /api/siswa/:id` 🔒 — Mengubah / menghapus siswa
- `GET /api/sesi?status=` 🔒 — Daftar sesi
- `POST /api/sesi` 🔒 — Membuat sesi, mengembalikan `kodeRoom`
- `PUT / DELETE /api/sesi/:id` 🔒 — Mengubah / menghapus sesi
- `GET /api/laporan/kelas/:id` 🔒 — Rekap akurasi per level Bloom

## Endpoint Mobile (`/api/mobile`)
- `POST /api/mobile/masuk` — Siswa masuk dengan `kodeKelas` + `nis`
- `GET /api/mobile/beranda` 🔑 — Sesi berlangsung, statistik, latihan terakhir
- `POST /api/mobile/sesi/gabung` 🔑 — Gabung sesi dengan `kodeRoom`
- `GET /api/mobile/latihan` 🔑 — Daftar latihan untuk kelas siswa
- `POST /api/mobile/latihan/:kuisId/mulai` 🔑 — Mulai percobaan latihan
- `POST /api/mobile/latihan/percobaan/:id/jawab` 🔑 — Kirim jawaban + tingkat keyakinan
- `GET /api/mobile/latihan/percobaan/:id/hasil` 🔑 — Nilai, akurasi per Bloom, nomor salah
- `GET /api/mobile/peringkat?periode=minggu` 🔑 — Peringkat siswa & tim
