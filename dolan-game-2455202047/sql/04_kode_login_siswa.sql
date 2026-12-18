USE dolan_game;

CREATE TABLE IF NOT EXISTS kode_login_siswa (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  siswa_id INT UNSIGNED NOT NULL,
  kode_hash CHAR(64) NOT NULL UNIQUE,
  berlaku_sampai DATETIME NOT NULL,
  digunakan_pada DATETIME NULL,
  dibuat_pada TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_kode_login_siswa_aktif (siswa_id, digunakan_pada, berlaku_sampai),
  CONSTRAINT fk_kode_login_siswa_siswa
    FOREIGN KEY (siswa_id) REFERENCES siswa(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
