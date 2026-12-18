CREATE TABLE IF NOT EXISTS public.guru (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  mapel VARCHAR(80),
  mata_pelajaran VARCHAR(100) NOT NULL DEFAULT 'Matematika',
  sekolah VARCHAR(120),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.kelas (
  id SERIAL PRIMARY KEY,
  guru_id INT NOT NULL REFERENCES public.guru(id) ON DELETE CASCADE,
  nama VARCHAR(40) NOT NULL,
  tahun_ajaran VARCHAR(20) NOT NULL,
  kode_gabung VARCHAR(10) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.siswa (
  id SERIAL PRIMARY KEY,
  kelas_id INT NOT NULL REFERENCES public.kelas(id) ON DELETE CASCADE,
  nama VARCHAR(100) NOT NULL,
  nis VARCHAR(20),
  tim_default CHAR(1) NOT NULL DEFAULT 'A' CHECK (tim_default IN ('A', 'B', 'C', 'D')),
  login_terakhir TIMESTAMPTZ,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_siswa_kelas_nis UNIQUE (kelas_id, nis)
);

CREATE TABLE IF NOT EXISTS public.smartboard (
  id SERIAL PRIMARY KEY,
  guru_id INT NOT NULL REFERENCES public.guru(id) ON DELETE CASCADE,
  nama VARCHAR(80) NOT NULL,
  kode_pairing VARCHAR(10) NOT NULL UNIQUE,
  terakhir_aktif TIMESTAMPTZ,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.kuis (
  id SERIAL PRIMARY KEY,
  guru_id INT NOT NULL REFERENCES public.guru(id) ON DELETE CASCADE,
  judul VARCHAR(150) NOT NULL,
  mapel VARCHAR(80),
  mata_pelajaran VARCHAR(100) NOT NULL DEFAULT 'Matematika',
  bab VARCHAR(80) NOT NULL,
  kelas_sasaran VARCHAR(10) NOT NULL DEFAULT '',
  status VARCHAR(8) NOT NULL DEFAULT 'draf' CHECK (status IN ('draf', 'siap')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.soal (
  id SERIAL PRIMARY KEY,
  kuis_id INT NOT NULL REFERENCES public.kuis(id) ON DELETE CASCADE,
  tipe VARCHAR(20) NOT NULL CHECK (tipe IN ('pg', 'tf', 'isian')),
  teks TEXT NOT NULL,
  bloom VARCHAR(5) CHECK (bloom IN ('C1', 'C2', 'C3', 'C4', 'C5', 'C6')),
  kesulitan VARCHAR(20) CHECK (kesulitan IN ('mudah', 'sedang', 'sulit')),
  durasi_detik INT DEFAULT 30,
  pembahasan TEXT,
  jawaban_isian VARCHAR(255),
  poin INT NOT NULL DEFAULT 100,
  urutan SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.opsi (
  id SERIAL PRIMARY KEY,
  soal_id INT NOT NULL REFERENCES public.soal(id) ON DELETE CASCADE,
  huruf CHAR(1) NOT NULL CHECK (huruf IN ('A', 'B', 'C', 'D')),
  teks VARCHAR(255) NOT NULL,
  is_kunci BOOLEAN DEFAULT FALSE,
  CONSTRAINT uq_opsi_soal_huruf UNIQUE (soal_id, huruf)
);

CREATE TABLE IF NOT EXISTS public.sesi (
  id SERIAL PRIMARY KEY,
  guru_id INT NOT NULL REFERENCES public.guru(id) ON DELETE CASCADE,
  kuis_id INT NOT NULL REFERENCES public.kuis(id) ON DELETE CASCADE,
  kelas_id INT NOT NULL REFERENCES public.kelas(id) ON DELETE CASCADE,
  nama VARCHAR(100) NOT NULL,
  template VARCHAR(30) NOT NULL CHECK (template IN ('speed_clash', 'rebut_sawah')),
  mode VARCHAR(20) NOT NULL CHECK (mode IN ('latihan', 'arena')),
  kode_room CHAR(6) UNIQUE NOT NULL,
  status VARCHAR(20) DEFAULT 'draf'
    CHECK (status IN ('draf', 'terjadwal', 'berlangsung', 'selesai')),
  jadwal TIMESTAMP,
  mulai_at TIMESTAMP,
  selesai_at TIMESTAMP
);

-- Rename the earlier game-specific participant table before creating the ERD table.
DO $$
BEGIN
  IF to_regclass('public.peserta_sesi') IS NOT NULL
     AND NOT EXISTS (
       SELECT 1
       FROM pg_attribute
       WHERE attrelid = to_regclass('public.peserta_sesi')
         AND attname = 'siswa_id'
         AND NOT attisdropped
     )
     AND to_regclass('public.peserta_game') IS NULL THEN
    ALTER TABLE public.peserta_sesi RENAME TO peserta_game;
  END IF;
END;
$$;

CREATE TABLE IF NOT EXISTS public.peserta_sesi (
  id SERIAL PRIMARY KEY,
  sesi_id INT NOT NULL REFERENCES public.sesi(id) ON DELETE CASCADE,
  siswa_id INT NOT NULL REFERENCES public.siswa(id) ON DELETE CASCADE,
  tim CHAR(1),
  poin INT DEFAULT 0,
  tereliminasi BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS public.petak_sawah (
  id SERIAL PRIMARY KEY,
  sesi_id INT NOT NULL REFERENCES public.sesi(id) ON DELETE CASCADE,
  baris SMALLINT NOT NULL,
  kolom SMALLINT NOT NULL,
  nilai INT NOT NULL CHECK (nilai IN (100, 200, 300, 500)),
  tim_pemilik CHAR(1)
);

CREATE TABLE IF NOT EXISTS public.latihan (
  id SERIAL PRIMARY KEY,
  siswa_id INT NOT NULL REFERENCES public.siswa(id) ON DELETE CASCADE,
  kuis_id INT NOT NULL REFERENCES public.kuis(id) ON DELETE CASCADE,
  skor INT NOT NULL DEFAULT 0,
  mulai_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  selesai_at TIMESTAMP,
  mulai_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  selesai_pada TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.jawaban (
  id SERIAL PRIMARY KEY,
  siswa_id INT NOT NULL REFERENCES public.siswa(id) ON DELETE CASCADE,
  soal_id INT NOT NULL REFERENCES public.soal(id) ON DELETE CASCADE,
  opsi_id INT REFERENCES public.opsi(id) ON DELETE SET NULL,
  sesi_id INT REFERENCES public.sesi(id) ON DELETE CASCADE,
  latihan_id INT REFERENCES public.latihan(id) ON DELETE CASCADE,
  isian VARCHAR(255),
  benar BOOLEAN DEFAULT FALSE,
  waktu_ms INT,
  yakin VARCHAR(20) CHECK (yakin IN ('ragu', 'cukup', 'yakin')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Compatibility tables keep the existing REST/game endpoints operational.
CREATE TABLE IF NOT EXISTS public.bank_soal (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  mata_pelajaran VARCHAR(100) NOT NULL,
  bab VARCHAR(120) NOT NULL,
  pertanyaan TEXT NOT NULL,
  pilihan_a VARCHAR(255) NOT NULL,
  pilihan_b VARCHAR(255) NOT NULL,
  pilihan_c VARCHAR(255) NOT NULL,
  pilihan_d VARCHAR(255) NOT NULL,
  kunci_jawaban VARCHAR(1) NOT NULL CHECK (kunci_jawaban IN ('A', 'B', 'C', 'D')),
  poin SMALLINT NOT NULL DEFAULT 100,
  durasi_detik SMALLINT NOT NULL DEFAULT 30,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.sesi_game (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  kode_pin VARCHAR(10) NOT NULL UNIQUE,
  judul_sesi VARCHAR(120) NOT NULL,
  mata_pelajaran VARCHAR(100),
  status VARCHAR(16) NOT NULL DEFAULT 'berlangsung'
    CHECK (status IN ('menunggu', 'berlangsung', 'selesai')),
  giliran_tim_id INTEGER,
  soal_aktif_id INTEGER,
  petak_aktif SMALLINT,
  soal_dibuka_pada TIMESTAMPTZ,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diperbarui_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.tim_sesi (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  sesi_id INTEGER NOT NULL REFERENCES public.sesi_game(id) ON DELETE CASCADE,
  nama_tim VARCHAR(60) NOT NULL,
  ikon VARCHAR(20) NOT NULL DEFAULT '🌾',
  warna VARCHAR(20) NOT NULL DEFAULT '#15803d',
  urutan SMALLINT NOT NULL DEFAULT 1,
  posisi_petak SMALLINT NOT NULL DEFAULT 0,
  skor INTEGER NOT NULL DEFAULT 0,
  jumlah_petak SMALLINT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.petak_arena (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  sesi_id INTEGER NOT NULL REFERENCES public.sesi_game(id) ON DELETE CASCADE,
  indeks_petak SMALLINT NOT NULL,
  nama_petak VARCHAR(60) NOT NULL,
  tipe_petak VARCHAR(20) NOT NULL DEFAULT 'sawah'
    CHECK (tipe_petak IN ('markas', 'sawah', 'lumbung_ilmu', 'bonus')),
  pengganda_poin SMALLINT NOT NULL DEFAULT 1,
  poin_petak SMALLINT NOT NULL DEFAULT 100,
  pemilik_tim_id INTEGER REFERENCES public.tim_sesi(id) ON DELETE SET NULL,
  soal_id INTEGER REFERENCES public.bank_soal(id) ON DELETE SET NULL,
  sudah_dijawab SMALLINT NOT NULL DEFAULT 0 CHECK (sudah_dijawab IN (0, 1)),
  CONSTRAINT uq_sesi_petak UNIQUE (sesi_id, indeks_petak)
);

CREATE TABLE IF NOT EXISTS public.peserta_game (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  sesi_id INTEGER NOT NULL REFERENCES public.sesi_game(id) ON DELETE CASCADE,
  tim_id INTEGER NOT NULL REFERENCES public.tim_sesi(id) ON DELETE CASCADE,
  nama_siswa VARCHAR(80) NOT NULL,
  skor_individu INTEGER NOT NULL DEFAULT 0,
  jawaban_benar INTEGER NOT NULL DEFAULT 0,
  total_jawaban INTEGER NOT NULL DEFAULT 0,
  bergabung_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.jawaban_sesi (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  sesi_id INTEGER NOT NULL REFERENCES public.sesi_game(id) ON DELETE CASCADE,
  peserta_id INTEGER REFERENCES public.peserta_game(id) ON DELETE SET NULL,
  tim_id INTEGER NOT NULL REFERENCES public.tim_sesi(id) ON DELETE CASCADE,
  soal_id INTEGER NOT NULL REFERENCES public.bank_soal(id) ON DELETE CASCADE,
  petak_indeks SMALLINT,
  pilihan_siswa VARCHAR(1) NOT NULL CHECK (pilihan_siswa IN ('A', 'B', 'C', 'D')),
  benar SMALLINT NOT NULL DEFAULT 0 CHECK (benar IN (0, 1)),
  poin_didapat INTEGER NOT NULL DEFAULT 0,
  mode_latihan SMALLINT NOT NULL DEFAULT 0 CHECK (mode_latihan IN (0, 1)),
  dijawab_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS public.kuis_soal (
  kuis_id INTEGER NOT NULL REFERENCES public.kuis(id) ON DELETE CASCADE,
  soal_id INTEGER NOT NULL REFERENCES public.bank_soal(id) ON DELETE CASCADE,
  urutan SMALLINT NOT NULL DEFAULT 1,
  PRIMARY KEY (kuis_id, soal_id)
);

CREATE TABLE IF NOT EXISTS public.metadata_soal (
  soal_id INTEGER PRIMARY KEY REFERENCES public.bank_soal(id) ON DELETE CASCADE,
  tipe VARCHAR(20) NOT NULL DEFAULT 'pilihan_ganda'
    CHECK (tipe IN ('pilihan_ganda', 'benar_salah', 'isian')),
  bloom VARCHAR(2) NOT NULL DEFAULT 'C2' CHECK (bloom IN ('C1', 'C2', 'C3', 'C4', 'C5', 'C6')),
  kesulitan VARCHAR(10) NOT NULL DEFAULT 'sedang' CHECK (kesulitan IN ('mudah', 'sedang', 'sulit')),
  pembahasan TEXT,
  jawaban_isian VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS public.sesi_web (
  sesi_id INTEGER PRIMARY KEY REFERENCES public.sesi_game(id) ON DELETE CASCADE,
  guru_id INTEGER NOT NULL REFERENCES public.guru(id) ON DELETE CASCADE,
  kuis_id INTEGER NOT NULL REFERENCES public.kuis(id) ON DELETE CASCADE,
  kelas_id INTEGER NOT NULL REFERENCES public.kelas(id) ON DELETE CASCADE,
  template VARCHAR(20) NOT NULL DEFAULT 'speed_clash'
    CHECK (template IN ('speed_clash', 'rebut_sawah')),
  mode VARCHAR(10) NOT NULL DEFAULT 'latihan' CHECK (mode IN ('latihan', 'arena')),
  jadwal TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.jawaban_latihan (
  id INTEGER GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  latihan_id INTEGER NOT NULL REFERENCES public.latihan(id) ON DELETE CASCADE,
  soal_id INTEGER NOT NULL REFERENCES public.bank_soal(id) ON DELETE CASCADE,
  pilihan_siswa VARCHAR(1) CHECK (pilihan_siswa IS NULL OR pilihan_siswa IN ('A', 'B', 'C', 'D')),
  jawaban_teks VARCHAR(255),
  benar SMALLINT NOT NULL DEFAULT 0 CHECK (benar IN (0, 1)),
  waktu_ms INTEGER NOT NULL DEFAULT 0,
  yakin VARCHAR(8) NOT NULL DEFAULT 'cukup' CHECK (yakin IN ('ragu', 'cukup', 'yakin')),
  dijawab_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_latihan_soal UNIQUE (latihan_id, soal_id)
);

CREATE TABLE IF NOT EXISTS public.kode_login_siswa (
  id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  siswa_id INTEGER NOT NULL REFERENCES public.siswa(id) ON DELETE CASCADE,
  kode_hash CHAR(64) NOT NULL UNIQUE,
  berlaku_sampai TIMESTAMPTZ NOT NULL,
  digunakan_pada TIMESTAMPTZ,
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

DO $$
DECLARE
  has_guru_mapel BOOLEAN;
  has_guru_mata_pelajaran BOOLEAN;
  has_kuis_mapel BOOLEAN;
  has_kuis_mata_pelajaran BOOLEAN;
  has_mulai_at BOOLEAN;
  has_mulai_pada BOOLEAN;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'guru' AND column_name = 'mapel'
  ) INTO has_guru_mapel;
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'guru' AND column_name = 'mata_pelajaran'
  ) INTO has_guru_mata_pelajaran;
  IF has_guru_mapel AND NOT has_guru_mata_pelajaran THEN
    ALTER TABLE public.guru ADD COLUMN mata_pelajaran VARCHAR(100);
    UPDATE public.guru SET mata_pelajaran = COALESCE(mapel, 'Matematika');
  ELSIF has_guru_mata_pelajaran AND NOT has_guru_mapel THEN
    ALTER TABLE public.guru ADD COLUMN mapel VARCHAR(80);
    UPDATE public.guru SET mapel = mata_pelajaran;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'kuis' AND column_name = 'mapel'
  ) INTO has_kuis_mapel;
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'kuis' AND column_name = 'mata_pelajaran'
  ) INTO has_kuis_mata_pelajaran;
  IF has_kuis_mapel AND NOT has_kuis_mata_pelajaran THEN
    ALTER TABLE public.kuis ADD COLUMN mata_pelajaran VARCHAR(100);
    UPDATE public.kuis SET mata_pelajaran = COALESCE(mapel, 'Matematika');
  ELSIF has_kuis_mata_pelajaran AND NOT has_kuis_mapel THEN
    ALTER TABLE public.kuis ADD COLUMN mapel VARCHAR(80);
    UPDATE public.kuis SET mapel = mata_pelajaran;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'latihan' AND column_name = 'mulai_at'
  ) INTO has_mulai_at;
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'latihan' AND column_name = 'mulai_pada'
  ) INTO has_mulai_pada;
  IF has_mulai_at AND NOT has_mulai_pada THEN
    ALTER TABLE public.latihan ADD COLUMN mulai_pada TIMESTAMPTZ;
    ALTER TABLE public.latihan ADD COLUMN selesai_pada TIMESTAMPTZ;
    UPDATE public.latihan SET mulai_pada = mulai_at, selesai_pada = selesai_at;
  ELSIF has_mulai_pada AND NOT has_mulai_at THEN
    ALTER TABLE public.latihan ADD COLUMN mulai_at TIMESTAMP;
    ALTER TABLE public.latihan ADD COLUMN selesai_at TIMESTAMP;
    UPDATE public.latihan SET mulai_at = mulai_pada, selesai_at = selesai_pada;
  END IF;
END;
$$;

ALTER TABLE public.guru ADD COLUMN IF NOT EXISTS mapel VARCHAR(80);
ALTER TABLE public.guru ADD COLUMN IF NOT EXISTS mata_pelajaran VARCHAR(100) DEFAULT 'Matematika';
ALTER TABLE public.guru ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.kuis ADD COLUMN IF NOT EXISTS mapel VARCHAR(80);
ALTER TABLE public.kuis ADD COLUMN IF NOT EXISTS mata_pelajaran VARCHAR(100) DEFAULT 'Matematika';
ALTER TABLE public.kuis ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.kuis ADD COLUMN IF NOT EXISTS diperbarui_pada TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.kelas ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.siswa ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.siswa ALTER COLUMN nis DROP NOT NULL;
ALTER TABLE public.smartboard ADD COLUMN IF NOT EXISTS created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.latihan ADD COLUMN IF NOT EXISTS mulai_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE public.latihan ADD COLUMN IF NOT EXISTS selesai_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_kelas_guru ON public.kelas(guru_id);
CREATE INDEX IF NOT EXISTS idx_kuis_guru ON public.kuis(guru_id);
CREATE INDEX IF NOT EXISTS idx_kode_login_siswa_aktif
  ON public.kode_login_siswa(siswa_id, digunakan_pada, berlaku_sampai);
CREATE INDEX IF NOT EXISTS idx_soal_kuis ON public.soal(kuis_id, urutan);
CREATE INDEX IF NOT EXISTS idx_opsi_soal ON public.opsi(soal_id);
CREATE INDEX IF NOT EXISTS idx_sesi_guru ON public.sesi(guru_id);
CREATE INDEX IF NOT EXISTS idx_peserta_sesi_siswa ON public.peserta_sesi(siswa_id);
CREATE INDEX IF NOT EXISTS idx_jawaban_sesi ON public.jawaban(sesi_id);
CREATE INDEX IF NOT EXISTS idx_jawaban_latihan ON public.jawaban(latihan_id);

CREATE OR REPLACE FUNCTION public.sync_mapel_aliases()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.mapel := COALESCE(NEW.mapel, NEW.mata_pelajaran);
    NEW.mata_pelajaran := COALESCE(NEW.mapel, NEW.mata_pelajaran);
  ELSIF NEW.mapel IS DISTINCT FROM OLD.mapel
     AND NEW.mata_pelajaran IS NOT DISTINCT FROM OLD.mata_pelajaran THEN
    NEW.mata_pelajaran := NEW.mapel;
  ELSIF NEW.mata_pelajaran IS DISTINCT FROM OLD.mata_pelajaran
     AND NEW.mapel IS NOT DISTINCT FROM OLD.mapel THEN
    NEW.mapel := NEW.mata_pelajaran;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS guru_sync_mapel_aliases ON public.guru;
CREATE TRIGGER guru_sync_mapel_aliases
BEFORE INSERT OR UPDATE ON public.guru
FOR EACH ROW EXECUTE FUNCTION public.sync_mapel_aliases();

DROP TRIGGER IF EXISTS kuis_sync_mapel_aliases ON public.kuis;
CREATE TRIGGER kuis_sync_mapel_aliases
BEFORE INSERT OR UPDATE ON public.kuis
FOR EACH ROW EXECUTE FUNCTION public.sync_mapel_aliases();

CREATE OR REPLACE FUNCTION public.sync_latihan_timestamps()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    NEW.mulai_at := COALESCE(NEW.mulai_at, NEW.mulai_pada);
    NEW.mulai_pada := COALESCE(NEW.mulai_at, NEW.mulai_pada);
    NEW.selesai_at := COALESCE(NEW.selesai_at, NEW.selesai_pada);
    NEW.selesai_pada := COALESCE(NEW.selesai_at, NEW.selesai_pada);
  ELSIF NEW.mulai_at IS DISTINCT FROM OLD.mulai_at
     AND NEW.mulai_pada IS NOT DISTINCT FROM OLD.mulai_pada THEN
    NEW.mulai_pada := NEW.mulai_at;
  ELSIF NEW.mulai_pada IS DISTINCT FROM OLD.mulai_pada
     AND NEW.mulai_at IS NOT DISTINCT FROM OLD.mulai_at THEN
    NEW.mulai_at := NEW.mulai_pada;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.selesai_at IS DISTINCT FROM OLD.selesai_at
       AND NEW.selesai_pada IS NOT DISTINCT FROM OLD.selesai_pada THEN
      NEW.selesai_pada := NEW.selesai_at;
    ELSIF NEW.selesai_pada IS DISTINCT FROM OLD.selesai_pada
       AND NEW.selesai_at IS NOT DISTINCT FROM OLD.selesai_at THEN
      NEW.selesai_at := NEW.selesai_pada;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS latihan_sync_timestamps ON public.latihan;
CREATE TRIGGER latihan_sync_timestamps
BEFORE INSERT OR UPDATE ON public.latihan
FOR EACH ROW EXECUTE FUNCTION public.sync_latihan_timestamps();

CREATE OR REPLACE FUNCTION public.set_diperbarui_pada()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.diperbarui_pada = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bank_soal_set_diperbarui_pada ON public.bank_soal;
CREATE TRIGGER bank_soal_set_diperbarui_pada
BEFORE UPDATE ON public.bank_soal
FOR EACH ROW EXECUTE FUNCTION public.set_diperbarui_pada();

DROP TRIGGER IF EXISTS sesi_game_set_diperbarui_pada ON public.sesi_game;
CREATE TRIGGER sesi_game_set_diperbarui_pada
BEFORE UPDATE ON public.sesi_game
FOR EACH ROW EXECUTE FUNCTION public.set_diperbarui_pada();

DROP TRIGGER IF EXISTS kuis_set_diperbarui_pada ON public.kuis;
CREATE TRIGGER kuis_set_diperbarui_pada
BEFORE UPDATE ON public.kuis
FOR EACH ROW EXECUTE FUNCTION public.set_diperbarui_pada();
