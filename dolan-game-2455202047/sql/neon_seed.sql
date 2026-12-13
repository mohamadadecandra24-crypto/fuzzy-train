SET search_path TO public;

INSERT INTO bank_soal (
  id, mata_pelajaran, bab, pertanyaan,
  pilihan_a, pilihan_b, pilihan_c, pilihan_d,
  kunci_jawaban, poin, durasi_detik
) VALUES
  (1, 'Matematika', 'Bab 3 Fungsi', 'Diketahui fungsi f(x) = 3x - 5. Nilai dari f(4) adalah ...', '5', '7', '12', '17', 'B', 100, 30),
  (2, 'Matematika', 'Bab 3 Fungsi', 'Jika g(x) = x + 4 dan h(x) = 2x, maka nilai fungsi komposisi (h o g)(3) adalah ...', '10', '11', '14', '16', 'C', 150, 35),
  (3, 'Matematika', 'Bab 3 Fungsi', 'Himpunan daerah hasil dari suatu pemetaan atau fungsi disebut ...', 'Domain', 'Kodomain', 'Range', 'Relasi', 'C', 100, 25),
  (4, 'Matematika', 'Bab 3 Fungsi', 'Invers dari fungsi f(x) = 2x + 6 adalah f^-1(x) = ...', '(x - 6) / 2', '(x + 6) / 2', '2x - 6', '(x - 3) / 2', 'A', 150, 35),
  (5, 'IPA Biologi', 'Sistem Gerak Manusia', 'Sendi yang memungkinkan gerakan ke segala arah, seperti pada pangkal lengan dan bahu, adalah sendi ...', 'Engsel', 'Peluru', 'Putar', 'Pelana', 'B', 100, 30),
  (6, 'IPA Biologi', 'Sistem Gerak Manusia', 'Berikut ini yang termasuk tulang penyusun rangka aksial manusia adalah ...', 'Tulang paha', 'Tulang hasta', 'Tulang belakang', 'Tulang selangka', 'C', 100, 30),
  (7, 'IPA Biologi', 'Sistem Gerak Manusia', 'Jenis jaringan otot yang bekerja di luar kesadaran dan hanya terdapat pada dinding jantung adalah ...', 'Otot lurik', 'Otot polos', 'Otot jantung', 'Otot bisep', 'C', 100, 25),
  (8, 'IPA Biologi', 'Sistem Gerak Manusia', 'Kelainan tulang belakang yang melengkung ke arah samping menyerupai huruf S disebut ...', 'Kifosis', 'Lordosis', 'Skoliosis', 'Osteoporosis', 'C', 150, 30),
  (9, 'Pemrograman Web', 'React & REST API', 'Hook pada React yang digunakan untuk menjalankan efek samping seperti fetch data API saat komponen dimuat adalah ...', 'useState', 'useEffect', 'useRef', 'useMemo', 'B', 100, 30),
  (10, 'Pemrograman Web', 'React & REST API', 'Kode status HTTP yang paling tepat dikembalikan server Express saat berhasil membuat data baru melalui POST adalah ...', '200 OK', '201 Created', '400 Bad Request', '404 Not Found', 'B', 100, 30),
  (11, 'Pemrograman Web', 'React & REST API', 'Pengaturan di package.json agar Node.js dapat menggunakan sintaks import/export ES Module adalah ...', '"module": "es6"', '"type": "module"', '"esm": true', '"syntax": "import"', 'B', 100, 25),
  (12, 'Pemrograman Web', 'React & REST API', 'Pada database PostgreSQL, placeholder parameter query biasanya ditulis menggunakan ...', 'Tanda tanya (?)', 'Tanda dolar ($1)', 'Tanda pagar (#)', 'Tanda persen (%)', 'B', 150, 30)
ON CONFLICT (id) DO UPDATE SET
  pertanyaan = EXCLUDED.pertanyaan,
  kunci_jawaban = EXCLUDED.kunci_jawaban;

INSERT INTO sesi_game (
  id, kode_pin, judul_sesi, mata_pelajaran, status, giliran_tim_id, soal_aktif_id, petak_aktif
) VALUES (1, '615207', 'Cerdas Cermat Sawah Nusantara', 'Semua Mapel', 'berlangsung', NULL, NULL, NULL)
ON CONFLICT (id) DO UPDATE SET judul_sesi = EXCLUDED.judul_sesi;

INSERT INTO tim_sesi (
  id, sesi_id, nama_tim, ikon, warna, urutan, posisi_petak, skor, jumlah_petak
) VALUES
  (1, 1, 'Tim Komering', '🌾', '#15803d', 1, 0, 100, 1),
  (2, 1, 'Tim Ogan', '🌊', '#0284c7', 2, 4, 100, 1),
  (3, 1, 'Tim Musi', '⛵', '#d97706', 3, 20, 100, 1),
  (4, 1, 'Tim Lematang', '🏔️', '#b91c1c', 4, 24, 100, 1)
ON CONFLICT (id) DO UPDATE SET nama_tim = EXCLUDED.nama_tim;

UPDATE sesi_game SET giliran_tim_id = 1 WHERE id = 1 AND giliran_tim_id IS NULL;

INSERT INTO petak_arena (
  sesi_id, indeks_petak, nama_petak, tipe_petak, pengganda_poin,
  poin_petak, pemilik_tim_id, soal_id, sudah_dijawab
) VALUES
  (1,  0, 'Markas Komering', 'markas',       1, 100, 1,    NULL, 1),
  (1,  1, 'Pematang Utara',  'sawah',        1,  75, NULL, 1,    0),
  (1,  2, 'Terusan Irigasi', 'sawah',        1, 150, NULL, 5,    0),
  (1,  3, 'Tanggul Barat',   'sawah',        1, 125, NULL, 9,    0),
  (1,  4, 'Markas Ogan',     'markas',       1, 100, 2,    NULL, 1),
  (1,  5, 'Kebun Talas',     'sawah',        1,  50, NULL, 2,    0),
  (1,  6, 'Saung Ilmu',      'sawah',        1, 200, NULL, 6,    0),
  (1,  7, 'Balai Desa',      'bonus',        1, 175, NULL, 10,   0),
  (1,  8, 'Gardu Tani',      'sawah',        1, 125, NULL, 3,    0),
  (1,  9, 'Bendungan Mini',  'sawah',        1,  75, NULL, 7,    0),
  (1, 10, 'Ladang Jagung',   'sawah',        1, 150, NULL, 11,   0),
  (1, 11, 'Kincir Air',      'sawah',        1, 250, NULL, 4,    0),
  (1, 12, 'Lumbung Ilmu',    'lumbung_ilmu', 2, 150, NULL, 12,   0),
  (1, 13, 'Jembatan Bambu',  'sawah',        1, 100, NULL, 8,    0),
  (1, 14, 'Padepokan',       'sawah',        1, 200, NULL, 1,    0),
  (1, 15, 'Pasar Tani',      'sawah',        1,  75, NULL, 5,    0),
  (1, 16, 'Telaga Hijau',    'sawah',        1, 175, NULL, 9,    0),
  (1, 17, 'Pendopo Belajar', 'bonus',        1, 250, NULL, 2,    0),
  (1, 18, 'Kebun Kopi',      'sawah',        1, 125, NULL, 6,    0),
  (1, 19, 'Pematang Selatan','sawah',        1,  50, NULL, 10,   0),
  (1, 20, 'Markas Musi',     'markas',       1, 100, 3,    NULL, 1),
  (1, 21, 'Dermaga Perahu',  'sawah',        1, 150, NULL, 3,    0),
  (1, 22, 'Sungai Jernih',   'sawah',        1, 200, NULL, 7,    0),
  (1, 23, 'Bukit Hijau',     'sawah',        1,  75, NULL, 11,   0),
  (1, 24, 'Markas Lematang', 'markas',       1, 100, 4,    NULL, 1)
ON CONFLICT (sesi_id, indeks_petak) DO UPDATE SET
  nama_petak = EXCLUDED.nama_petak,
  tipe_petak = EXCLUDED.tipe_petak,
  pengganda_poin = EXCLUDED.pengganda_poin,
  poin_petak = EXCLUDED.poin_petak;

INSERT INTO peserta_sesi (
  id, sesi_id, tim_id, nama_siswa, skor_individu, jawaban_benar, total_jawaban
) VALUES
  (1, 1, 1, 'Raka Pratama', 100, 1, 1),
  (2, 1, 2, 'Siti Aisyah', 100, 1, 1)
ON CONFLICT (id) DO UPDATE SET nama_siswa = EXCLUDED.nama_siswa;

SELECT setval(pg_get_serial_sequence('public.bank_soal', 'id'),
  GREATEST(COALESCE(MAX(id), 1), 1), MAX(id) IS NOT NULL) FROM public.bank_soal;
SELECT setval(pg_get_serial_sequence('public.sesi_game', 'id'),
  GREATEST(COALESCE(MAX(id), 1), 1), MAX(id) IS NOT NULL) FROM public.sesi_game;
SELECT setval(pg_get_serial_sequence('public.tim_sesi', 'id'),
  GREATEST(COALESCE(MAX(id), 1), 1), MAX(id) IS NOT NULL) FROM public.tim_sesi;
SELECT setval(pg_get_serial_sequence('public.peserta_sesi', 'id'),
  GREATEST(COALESCE(MAX(id), 1), 1), MAX(id) IS NOT NULL) FROM public.peserta_sesi;
