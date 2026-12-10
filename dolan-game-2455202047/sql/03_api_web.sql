USE dolan_game;

CREATE TABLE IF NOT EXISTS guru (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  mata_pelajaran VARCHAR(100) NOT NULL DEFAULT 'Matematika',
  sekolah VARCHAR(160) NOT NULL DEFAULT '',
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kelas (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  nama VARCHAR(100) NOT NULL,
  tahun_ajaran VARCHAR(40) NOT NULL,
  kode_gabung VARCHAR(12) NOT NULL UNIQUE,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_kelas_guru (guru_id),
  CONSTRAINT fk_kelas_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS siswa (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  kelas_id INT UNSIGNED NOT NULL,
  nama VARCHAR(120) NOT NULL,
  nis VARCHAR(40) NOT NULL,
  tim_default ENUM('A', 'B', 'C', 'D') NOT NULL DEFAULT 'A',
  login_terakhir TIMESTAMP NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_siswa_kelas_nis (kelas_id, nis),
  CONSTRAINT fk_siswa_kelas FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kuis (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  judul VARCHAR(160) NOT NULL,
  mata_pelajaran VARCHAR(100) NOT NULL,
  bab VARCHAR(120) NOT NULL,
  kelas_sasaran VARCHAR(60) NOT NULL DEFAULT '',
  status ENUM('draf', 'siap') NOT NULL DEFAULT 'draf',
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diperbarui_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_kuis_guru (guru_id),
  CONSTRAINT fk_kuis_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS kuis_soal (
  kuis_id INT UNSIGNED NOT NULL,
  soal_id INT UNSIGNED NOT NULL,
  urutan SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  PRIMARY KEY (kuis_id, soal_id),
  CONSTRAINT fk_kuis_soal_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE,
  CONSTRAINT fk_kuis_soal_bank FOREIGN KEY (soal_id) REFERENCES bank_soal(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS metadata_soal (
  soal_id INT UNSIGNED PRIMARY KEY,
  tipe ENUM('pilihan_ganda', 'benar_salah', 'isian') NOT NULL DEFAULT 'pilihan_ganda',
  bloom ENUM('C1', 'C2', 'C3', 'C4', 'C5', 'C6') NOT NULL DEFAULT 'C2',
  kesulitan ENUM('mudah', 'sedang', 'sulit') NOT NULL DEFAULT 'sedang',
  pembahasan TEXT NULL,
  jawaban_isian VARCHAR(255) NULL,
  CONSTRAINT fk_metadata_soal_bank FOREIGN KEY (soal_id) REFERENCES bank_soal(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sesi_web (
  sesi_id INT UNSIGNED PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  kuis_id INT UNSIGNED NOT NULL,
  kelas_id INT UNSIGNED NOT NULL,
  template ENUM('speed_clash', 'rebut_sawah') NOT NULL DEFAULT 'speed_clash',
  mode ENUM('latihan', 'arena') NOT NULL DEFAULT 'latihan',
  jadwal DATETIME NULL,
  CONSTRAINT fk_sesi_web_game FOREIGN KEY (sesi_id) REFERENCES sesi_game(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesi_web_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesi_web_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE,
  CONSTRAINT fk_sesi_web_kelas FOREIGN KEY (kelas_id) REFERENCES kelas(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS latihan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT UNSIGNED NOT NULL,
  kuis_id INT UNSIGNED NOT NULL,
  skor INT UNSIGNED NOT NULL DEFAULT 0,
  mulai_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  selesai_pada TIMESTAMP NULL,
  CONSTRAINT fk_latihan_siswa FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE,
  CONSTRAINT fk_latihan_kuis FOREIGN KEY (kuis_id) REFERENCES kuis(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS jawaban_latihan (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  latihan_id INT UNSIGNED NOT NULL,
  soal_id INT UNSIGNED NOT NULL,
  pilihan_siswa ENUM('A', 'B', 'C', 'D') NULL,
  jawaban_teks VARCHAR(255) NULL,
  benar TINYINT(1) NOT NULL DEFAULT 0,
  waktu_ms INT UNSIGNED NOT NULL DEFAULT 0,
  yakin ENUM('ragu', 'cukup', 'yakin') NOT NULL DEFAULT 'cukup',
  dijawab_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_latihan_soal (latihan_id, soal_id),
  CONSTRAINT fk_jawaban_latihan_latihan FOREIGN KEY (latihan_id) REFERENCES latihan(id) ON DELETE CASCADE,
  CONSTRAINT fk_jawaban_latihan_soal FOREIGN KEY (soal_id) REFERENCES bank_soal(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS smartboard (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  guru_id INT UNSIGNED NOT NULL,
  nama VARCHAR(120) NOT NULL,
  kode_pairing VARCHAR(20) NOT NULL UNIQUE,
  terakhir_aktif TIMESTAMP NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_smartboard_guru FOREIGN KEY (guru_id) REFERENCES guru(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
