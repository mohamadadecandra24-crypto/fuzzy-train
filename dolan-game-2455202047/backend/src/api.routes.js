import { createHash, randomBytes, randomInt } from "node:crypto";
import { Router } from "express";
import pool from "./db.js";
import {
  authGuru,
  authSiswa,
  buatTokenGuru,
  buatTokenSiswa,
  hashPassword,
  verifyPassword,
} from "./auth.js";
import {
  buatSesiArena,
  detailSesi,
  gabungSesi,
} from "./game.repository.js";

const router = Router();
const hurufOpsi = ["A", "B", "C", "D"];
const timSiswa = {
  A: { nama: "Komering", warna: "#A5B4FC", teks: "#1E1B4B" },
  B: { nama: "Ogan", warna: "#FDBA74", teks: "#431407" },
  C: { nama: "Lematang", warna: "#5EEAD4", teks: "#042F2E" },
  D: { nama: "Musi", warna: "#F9A8D4", teks: "#500724" },
};

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function kirim(res, data, pesan, status = 200) {
  return res.status(status).json({ data, pesan });
}

function galat(statusCode, pesan) {
  const error = new Error(pesan);
  error.statusCode = statusCode;
  return error;
}

function idValid(value) {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function hashKodeRedeem(code) {
  return createHash("sha256").update(code).digest("hex");
}

function validasiDurasi(value, fallback = 30) {
  const durasi = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(durasi) || durasi < 5 || durasi > 180) {
    throw galat(400, "Durasi soal harus bilangan bulat 5 sampai 180 detik.");
  }
  return durasi;
}

function validasiPoin(value, fallback = 100) {
  const poin = value === undefined ? fallback : Number(value);
  if (!Number.isInteger(poin) || poin < 10 || poin > 1000) {
    throw galat(400, "Poin soal harus bilangan bulat 10 sampai 1000.");
  }
  return poin;
}

function statusKuis(value) {
  const normalized = String(value || "draf").toLowerCase();
  return normalized === "siap" ? "siap" : normalized === "draf" ? "draf" : null;
}

function validasiOpsi(options, expectedLabels = hurufOpsi) {
  if (!Array.isArray(options) || options.length !== expectedLabels.length) {
    throw galat(400, `Soal harus memiliki tepat ${expectedLabels.length} opsi.`);
  }
  const normalized = options.map((option) => ({
    huruf: String(option.huruf || option.label || "").toUpperCase(),
    teks: String(option.teks || option.text || "").trim(),
    kunci: Boolean(option.kunci || option.isKunci),
  }));
  if (
    normalized.some((option) => !expectedLabels.includes(option.huruf) || !option.teks) ||
    new Set(normalized.map((option) => option.huruf)).size !== expectedLabels.length ||
    normalized.filter((option) => option.kunci).length !== 1
  ) {
    throw galat(400, "Label opsi tidak valid, teks wajib diisi, dan tepat satu opsi menjadi kunci.");
  }
  const result = Object.fromEntries(normalized.map((option) => [option.huruf, option]));
  for (const label of hurufOpsi) {
    if (!result[label]) result[label] = { huruf: label, teks: "", kunci: false };
  }
  return result;
}

function dataJawabanSoal(type, body) {
  if (type === "isian") {
    const jawaban = String(body.jawabanBenar || "").trim();
    if (!jawaban) throw galat(400, "Jawaban benar untuk soal isian wajib diisi.");
    return {
      opsi: {
        A: { huruf: "A", teks: jawaban, kunci: true },
        B: { huruf: "B", teks: "", kunci: false },
        C: { huruf: "C", teks: "", kunci: false },
        D: { huruf: "D", teks: "", kunci: false },
      },
      jawabanIsian: jawaban,
    };
  }
  const labels = type === "benar_salah" ? ["A", "B"] : hurufOpsi;
  return { opsi: validasiOpsi(body.opsi, labels), jawabanIsian: null };
}

function mapQuestion(row) {
  const tipe = row.tipe || "pilihan_ganda";
  return {
    id: row.id,
    kuisId: row.kuis_id,
    tipe,
    teks: row.pertanyaan,
    opsi: (tipe === "benar_salah" ? ["A", "B"] : tipe === "isian" ? [] : hurufOpsi).map((huruf) => ({
      huruf,
      teks: row[`pilihan_${huruf.toLowerCase()}`],
      kunci: row.kunci_jawaban === huruf,
    })),
    ...(tipe === "isian" ? { jawabanBenar: row.jawaban_isian || row.pilihan_a } : {}),
    bloom: row.bloom || "C2",
    kesulitan: row.kesulitan || "sedang",
    durasiDetik: row.durasi_detik,
    pembahasan: row.pembahasan || "",
  };
}

async function ambilSoal(soalId) {
  const [rows] = await pool.query(
    `SELECT bs.*, ms.tipe, ms.bloom, ms.kesulitan, ms.pembahasan, ms.jawaban_isian, ks.kuis_id
     FROM bank_soal bs
     LEFT JOIN metadata_soal ms ON ms.soal_id = bs.id
     LEFT JOIN kuis_soal ks ON ks.soal_id = bs.id
     WHERE bs.id = ?
     ORDER BY ks.urutan ASC
     LIMIT 1`,
    [soalId]
  );
  return rows[0] ? mapQuestion(rows[0]) : null;
}

async function kuisMilikGuru(kuisId, guruId) {
  const [rows] = await pool.query(
    "SELECT * FROM kuis WHERE id = ? AND guru_id = ? LIMIT 1",
    [kuisId, guruId]
  );
  return rows[0] || null;
}

async function kelasMilikGuru(kelasId, guruId) {
  const [rows] = await pool.query(
    "SELECT * FROM kelas WHERE id = ? AND guru_id = ? LIMIT 1",
    [kelasId, guruId]
  );
  return rows[0] || null;
}

async function buatKodeGabung(conn) {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = `KLS-${randomBytes(3).toString("hex").toUpperCase()}`;
    const [existing] = await conn.query(
      "SELECT id FROM kelas WHERE kode_gabung = ? LIMIT 1",
      [code]
    );
    if (existing.length === 0) return code;
  }
  throw galat(500, "Gagal membuat kode kelas unik.");
}

router.post("/auth/setup", asyncRoute(async (req, res) => {
  const nama = String(req.body?.nama || "").trim();
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  const mataPelajaran = String(req.body?.mataPelajaran || "Matematika").trim();
  const sekolah = String(req.body?.sekolah || "").trim();
  if (!nama || !email || !password) throw galat(400, "Nama, email, dan kata sandi wajib diisi.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw galat(400, "Format email tidak valid.");
  if (nama.length > 100 || email.length > 120 || mataPelajaran.length > 80 || sekolah.length > 120) {
    throw galat(400, "Nama, email, mata pelajaran, atau sekolah melebihi batas karakter.");
  }
  if (password.length < 6) throw galat(400, "Kata sandi harus minimal 6 karakter.");

  const conn = await pool.getConnection();
  let lockAcquired = false;
  try {
    if (pool.databaseType === "postgres") {
      const [lockRows] = await conn.query(
        "SELECT pg_try_advisory_lock(hashtext('dolan_guru_setup')::bigint) AS acquired"
      );
      lockAcquired = Number(lockRows[0]?.acquired) === 1;
      if (!lockAcquired) throw galat(503, "Setup akun sedang dipakai. Coba lagi.");
    }

    const [rows] = await conn.query("SELECT COUNT(*) AS jumlah FROM guru");
    if (Number(rows[0].jumlah) > 0) {
      throw galat(409, "Akun guru sudah dibuat. Silakan masuk.");
    }

    const passwordHash = await hashPassword(password);
    const [result] = await conn.query(
      `INSERT INTO guru (nama, email, password_hash, mata_pelajaran, sekolah)
       VALUES (?, ?, ?, ?, ?)`,
      [nama, email, passwordHash, mataPelajaran, sekolah]
    );
    const guru = { id: result.insertId, nama, email, mataPelajaran, sekolah };
    kirim(res, { guru, token: buatTokenGuru(guru) }, "Akun guru berhasil dibuat.", 201);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") throw galat(409, "Email sudah terdaftar.");
    throw error;
  } finally {
    if (lockAcquired) {
      await conn.query("SELECT pg_advisory_unlock(hashtext('dolan_guru_setup')::bigint)");
    }
    conn.release();
  }
}));

router.post("/auth/login", asyncRoute(async (req, res) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const password = String(req.body?.password || "");
  if (!email || !password) throw galat(400, "Email dan kata sandi wajib diisi.");
  const [rows] = await pool.query("SELECT * FROM guru WHERE email = ? LIMIT 1", [email]);
  const guruRow = rows[0];
  if (!guruRow || !(await verifyPassword(password, guruRow.password_hash))) {
    throw galat(401, "Email atau kata sandi tidak sesuai.");
  }
  const guru = {
    id: guruRow.id,
    nama: guruRow.nama,
    email: guruRow.email,
    mataPelajaran: guruRow.mata_pelajaran,
    sekolah: guruRow.sekolah,
  };
  kirim(res, { guru, token: buatTokenGuru(guru) }, "Berhasil masuk.");
}));

router.post("/mobile/masuk", asyncRoute(async (req, res) => {
  const kodeRedeem = String(req.body?.kodeRedeem || "").replace(/\s+/g, "");
  if (kodeRedeem) {
    const nama = String(req.body?.nama || "").trim();
    if (!/^\d{6}$/.test(kodeRedeem) || !nama) {
      throw galat(400, "Kode masuk enam digit dan nama siswa wajib diisi.");
    }

    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.query(
        `SELECT kr.id AS kode_id, s.id, s.nama, s.nis, s.tim_default, s.kelas_id,
                k.nama AS nama_kelas
         FROM kode_login_siswa kr
         JOIN siswa s ON s.id = kr.siswa_id
         JOIN kelas k ON k.id = s.kelas_id
         WHERE kr.kode_hash = ? AND kr.digunakan_pada IS NULL
           AND kr.berlaku_sampai > NOW()
         LIMIT 1 FOR UPDATE`,
        [hashKodeRedeem(kodeRedeem)]
      );
      if (!rows[0] || rows[0].nama.localeCompare(nama, undefined, { sensitivity: "base" }) !== 0) {
        throw galat(401, "Kode tidak valid, nama tidak cocok, atau kode sudah kedaluwarsa.");
      }

      const siswa = rows[0];
      const token = buatTokenSiswa(siswa);
      await conn.query("UPDATE kode_login_siswa SET digunakan_pada = NOW() WHERE id = ?", [siswa.kode_id]);
      await conn.query("UPDATE siswa SET login_terakhir = NOW() WHERE id = ?", [siswa.id]);
      await conn.commit();
      kirim(res, {
        token,
        siswa: {
          id: siswa.id,
          nama: siswa.nama,
          nis: siswa.nis,
          kelas: siswa.nama_kelas,
          tim: siswa.tim_default,
          timNama: timSiswa[siswa.tim_default]?.nama,
        },
      }, "Berhasil masuk.", 200);
      return;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
  }

  const kodeKelas = String(req.body?.kodeKelas || "").trim().toUpperCase();
  const nis = String(req.body?.nis || "").trim();
  if (!kodeKelas || !nis) throw galat(400, "Kode kelas dan NIS wajib diisi.");
  const [rows] = await pool.query(
    `SELECT s.id, s.nama, s.nis, s.tim_default, s.kelas_id,
            k.nama AS nama_kelas, k.kode_gabung
     FROM siswa s
     JOIN kelas k ON k.id = s.kelas_id
     WHERE k.kode_gabung = ? AND s.nis = ?
     LIMIT 1`,
    [kodeKelas, nis]
  );
  if (!rows[0]) throw galat(404, "Kode kelas atau NIS tidak ditemukan.");
  await pool.query("UPDATE siswa SET login_terakhir = NOW() WHERE id = ?", [rows[0].id]);
  const siswa = rows[0];
  kirim(res, {
    token: buatTokenSiswa(siswa),
    siswa: {
      id: siswa.id,
      nama: siswa.nama,
      nis: siswa.nis,
      kelas: siswa.nama_kelas,
      tim: siswa.tim_default,
      timNama: timSiswa[siswa.tim_default]?.nama,
    },
  }, "Berhasil masuk.");
}));

router.get("/mobile/beranda", authSiswa, asyncRoute(async (req, res) => {
  const [students] = await pool.query(
    `SELECT s.id, s.nama, s.nis, s.tim_default, k.nama AS nama_kelas
     FROM siswa s JOIN kelas k ON k.id = s.kelas_id
     WHERE s.id = ? AND s.kelas_id = ? LIMIT 1`,
    [req.siswaId, req.kelasId]
  );
  if (!students[0]) throw galat(404, "Data siswa tidak ditemukan.");
  const siswa = students[0];
  const [sessions] = await pool.query(
    `SELECT sg.id, sg.kode_pin AS kodeRoom, sg.judul_sesi AS nama,
            sg.status, sw.template, sw.mode, q.judul AS kuis
     FROM sesi_web sw
     JOIN sesi_game sg ON sg.id = sw.sesi_id
     JOIN kuis q ON q.id = sw.kuis_id
     WHERE sw.kelas_id = ? AND sg.status IN ('menunggu', 'berlangsung')
     ORDER BY sg.id DESC`,
    [req.kelasId]
  );
  const [attempts] = await pool.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(j.benar), 0) AS benar,
            COALESCE(SUM(j.poin_didapat), 0) AS poin
     FROM jawaban_sesi j
     JOIN peserta_game ps ON ps.id = j.peserta_id
     JOIN sesi_web sw ON sw.sesi_id = j.sesi_id
     WHERE sw.kelas_id = ? AND LOWER(ps.nama_siswa) = LOWER(?)`,
    [req.kelasId, siswa.nama]
  );
  const [lastPractice] = await pool.query(
    `SELECT l.id, l.skor, l.selesai_pada, q.judul AS kuis
     FROM latihan l JOIN kuis q ON q.id = l.kuis_id
     WHERE l.siswa_id = ? AND l.selesai_pada IS NOT NULL
     ORDER BY l.selesai_pada DESC LIMIT 1`,
    [siswa.id]
  );
  kirim(res, {
    siswa: { nama: siswa.nama, kelas: siswa.nama_kelas, tim: siswa.tim_default },
    sesiBerlangsung: sessions,
    statistik: {
      totalJawaban: Number(attempts[0].total),
      jawabanBenar: Number(attempts[0].benar),
      poin: Number(attempts[0].poin),
    },
    latihanTerakhir: lastPractice[0] || null,
  }, "Beranda siswa berhasil dimuat.");
}));

router.post("/mobile/sesi/gabung", authSiswa, asyncRoute(async (req, res) => {
  const kodeRoom = String(req.body?.kodeRoom || "").replace(/\s+/g, "");
  if (!kodeRoom) throw galat(400, "Kode room wajib diisi.");
  const [rows] = await pool.query(
    "SELECT id, nama, tim_default FROM siswa WHERE id = ? AND kelas_id = ? LIMIT 1",
    [req.siswaId, req.kelasId]
  );
  if (!rows[0]) throw galat(404, "Data siswa tidak ditemukan.");
  const sesi = await detailSesi(kodeRoom);
  const timNama = timSiswa[rows[0].tim_default]?.nama;
  const tim = sesi.tim.find((item) => item.namaTim.replace(/^Tim\s+/i, "") === timNama);
  if (!tim) throw galat(409, "Tim default siswa tidak tersedia pada sesi ini.");
  const hasil = await gabungSesi({
    kodePin: kodeRoom,
    namaSiswa: rows[0].nama,
    timId: tim.id,
  });
  kirim(res, hasil, "Berhasil bergabung ke sesi.", 201);
}));

router.get("/mobile/latihan", authSiswa, asyncRoute(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT q.id, q.judul, q.mata_pelajaran, q.bab, COUNT(ks.soal_id) AS jumlah_soal
     FROM kuis q
     JOIN kelas k ON k.guru_id = q.guru_id
     JOIN kuis_soal ks ON ks.kuis_id = q.id
     WHERE k.id = ? AND q.status = 'siap'
     GROUP BY q.id
     HAVING COUNT(ks.soal_id) > 0
     ORDER BY q.judul`,
    [req.kelasId]
  );
  kirim(res, rows.map((row) => ({
    id: row.id,
    judul: row.judul,
    mataPelajaran: row.mata_pelajaran,
    bab: row.bab,
    jumlahSoal: Number(row.jumlah_soal),
  })), "Daftar latihan berhasil dimuat.");
}));

router.post("/mobile/latihan/:kuisId/mulai", authSiswa, asyncRoute(async (req, res) => {
  const kuisId = idValid(req.params.kuisId);
  if (!kuisId) throw galat(400, "ID kuis tidak valid.");
  const [quizzes] = await pool.query(
    `SELECT q.id, q.judul, q.status FROM kuis q
     JOIN kelas k ON k.guru_id = q.guru_id
     WHERE q.id = ? AND k.id = ? AND q.status = 'siap'
     LIMIT 1`,
    [kuisId, req.kelasId]
  );
  if (!quizzes[0]) throw galat(404, "Latihan tidak tersedia untuk kelas ini.");
  const [questions] = await pool.query(
    `SELECT bs.*, ms.tipe, ms.bloom, ms.kesulitan, ms.pembahasan, ms.jawaban_isian, ks.kuis_id
     FROM kuis_soal ks
     JOIN bank_soal bs ON bs.id = ks.soal_id
     LEFT JOIN metadata_soal ms ON ms.soal_id = bs.id
     WHERE ks.kuis_id = ? ORDER BY ks.urutan, bs.id`,
    [kuisId]
  );
  if (!questions.length) throw galat(400, "Kuis belum memiliki soal.");
  const [result] = await pool.query(
    "INSERT INTO latihan (siswa_id, kuis_id) VALUES (?, ?)",
    [req.siswaId, kuisId]
  );
  kirim(res, {
    id: result.insertId,
    kuis: quizzes[0].judul,
    soal: questions.map((row) => {
      const question = mapQuestion(row);
      return {
        id: question.id,
        tipe: question.tipe,
        teks: question.teks,
        opsi: question.opsi.map(({ huruf, teks }) => ({ huruf, teks })),
        bloom: question.bloom,
        durasiDetik: question.durasiDetik,
      };
    }),
  }, "Latihan dimulai.", 201);
}));

router.post("/mobile/latihan/percobaan/:id/jawab", authSiswa, asyncRoute(async (req, res) => {
  const attemptId = idValid(req.params.id);
  const questionId = idValid(req.body?.soalId);
  const pilihan = String(req.body?.opsi || "").toUpperCase();
  const jawabanTeks = String(req.body?.jawaban || "").trim();
  const yakin = String(req.body?.yakin || req.body?.keyakinan || "cukup").toLowerCase();
  const waktuMs = Math.max(0, Math.min(Number(req.body?.waktuMs) || 0, 3600000));
  if (!attemptId || !questionId) throw galat(400, "ID percobaan atau soal tidak valid.");
  if (!["ragu", "cukup", "yakin"].includes(yakin)) throw galat(400, "Tingkat keyakinan tidak valid.");

  const [attempts] = await pool.query(
    `SELECT l.id, l.kuis_id, l.selesai_pada
     FROM latihan l WHERE l.id = ? AND l.siswa_id = ? LIMIT 1`,
    [attemptId, req.siswaId]
  );
  if (!attempts[0]) throw galat(404, "Percobaan latihan tidak ditemukan.");
  if (attempts[0].selesai_pada) throw galat(409, "Latihan ini sudah selesai.");

  const [questions] = await pool.query(
    `SELECT bs.id, bs.kunci_jawaban, bs.poin, ms.tipe, ms.jawaban_isian, bs.pilihan_a
     FROM bank_soal bs JOIN kuis_soal ks ON ks.soal_id = bs.id
     LEFT JOIN metadata_soal ms ON ms.soal_id = bs.id
     WHERE bs.id = ? AND ks.kuis_id = ? LIMIT 1`,
    [questionId, attempts[0].kuis_id]
  );
  if (!questions[0]) throw galat(404, "Soal tidak ditemukan pada latihan ini.");
  const tipe = questions[0].tipe || "pilihan_ganda";
  const isIsian = tipe === "isian";
  const pilihanYangDiizinkan = tipe === "benar_salah" ? ["A", "B"] : hurufOpsi;
  if (isIsian ? !jawabanTeks : !pilihanYangDiizinkan.includes(pilihan)) {
    throw galat(400, isIsian ? "Jawaban isian wajib diisi." : "Pilihan jawaban tidak valid.");
  }
  const benar = isIsian
    ? jawabanTeks.localeCompare(
        questions[0].jawaban_isian || questions[0].pilihan_a,
        undefined,
        { sensitivity: "accent" }
      ) === 0
    : questions[0].kunci_jawaban === pilihan;
  const poinSoal = Number(questions[0].poin);
  const poinDidapat = benar ? (Number.isFinite(poinSoal) ? poinSoal : 100) : 0;
  try {
    await pool.query(
      `INSERT INTO jawaban_latihan
       (latihan_id, soal_id, pilihan_siswa, jawaban_teks, benar, waktu_ms, yakin)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [attemptId, questionId, isIsian ? null : pilihan, isIsian ? jawabanTeks : null, benar ? 1 : 0, waktuMs, yakin]
    );
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") throw galat(409, "Jawaban soal ini sudah dikirim.");
    throw error;
  }
  if (poinDidapat > 0) {
    await pool.query("UPDATE latihan SET skor = skor + ? WHERE id = ?", [poinDidapat, attemptId]);
  }

  const [counts] = await pool.query(
    `SELECT COUNT(*) AS dijawab,
            (SELECT COUNT(*) FROM kuis_soal WHERE kuis_id = ?) AS total
     FROM jawaban_latihan WHERE latihan_id = ?`,
    [attempts[0].kuis_id, attemptId]
  );
  const selesai = Number(counts[0].dijawab) >= Number(counts[0].total);
  if (selesai) await pool.query("UPDATE latihan SET selesai_pada = NOW() WHERE id = ?", [attemptId]);
  kirim(res, {
    percobaanId: attemptId,
    diterima: true,
    benar,
    poinDidapat,
    selesai,
  }, "Jawaban berhasil dikirim.");
}));

router.get("/mobile/latihan/percobaan/:id/hasil", authSiswa, asyncRoute(async (req, res) => {
  const attemptId = idValid(req.params.id);
  if (!attemptId) throw galat(400, "ID percobaan tidak valid.");
  const [attempts] = await pool.query(
    `SELECT l.id, l.skor, l.mulai_pada, l.selesai_pada, q.judul
     FROM latihan l JOIN kuis q ON q.id = l.kuis_id
     WHERE l.id = ? AND l.siswa_id = ? LIMIT 1`,
    [attemptId, req.siswaId]
  );
  if (!attempts[0]) throw galat(404, "Percobaan latihan tidak ditemukan.");
  if (!attempts[0].selesai_pada) throw galat(409, "Latihan belum selesai.");
  const [summary] = await pool.query(
    `SELECT COUNT(*) AS jumlah,
            COALESCE(SUM(j.benar), 0) AS benar
     FROM jawaban_latihan j WHERE j.latihan_id = ?`,
    [attemptId]
  );
  const [bloomRows] = await pool.query(
    `SELECT COALESCE(ms.bloom, 'C2') AS bloom,
            ROUND(AVG(j.benar) * 100) AS persen_benar
     FROM jawaban_latihan j
     LEFT JOIN metadata_soal ms ON ms.soal_id = j.soal_id
     WHERE j.latihan_id = ?
     GROUP BY COALESCE(ms.bloom, 'C2')`,
    [attemptId]
  );
  const [wrongRows] = await pool.query(
    `SELECT bs.id, bs.pertanyaan, bs.kunci_jawaban, bs.pilihan_a,
            ms.tipe, ms.jawaban_isian, j.pilihan_siswa, j.jawaban_teks
     FROM jawaban_latihan j JOIN bank_soal bs ON bs.id = j.soal_id
     LEFT JOIN metadata_soal ms ON ms.soal_id = bs.id
     WHERE j.latihan_id = ? AND j.benar = 0 ORDER BY j.id`,
    [attemptId]
  );
  kirim(res, {
    id: attemptId,
    kuis: attempts[0].judul,
    skor: Number(attempts[0].skor),
    jumlahJawaban: Number(summary[0].jumlah),
    jawabanBenar: Number(summary[0].benar),
    akurasiBloom: bloomRows.map((row) => ({
      bloom: row.bloom,
      persenBenar: Number(row.persen_benar) || 0,
    })),
    soalSalah: wrongRows.map((row) => ({
      id: row.id,
      teks: row.pertanyaan,
      pilihanSiswa: row.jawaban_teks || row.pilihan_siswa,
      kunci: row.tipe === "isian" ? row.jawaban_isian || row.pilihan_a : row.kunci_jawaban,
    })),
  }, "Hasil latihan berhasil dimuat.");
}));

router.get("/mobile/peringkat", authSiswa, asyncRoute(async (req, res) => {
  const periode = String(req.query.periode || "semua").toLowerCase();
  const interval = {
    minggu: "7 days",
    bulan: "30 days",
  }[periode];
  const dateFilter = interval ? `AND l.selesai_pada >= NOW() - INTERVAL '${interval}'` : "";
  const [rows] = await pool.query(
    `SELECT s.id, s.nama, s.tim_default,
            COALESCE(SUM(l.skor), 0) AS poin,
            COUNT(l.id) AS jumlah_latihan
     FROM siswa s
     LEFT JOIN latihan l ON l.siswa_id = s.id ${dateFilter}
     WHERE s.kelas_id = ?
     GROUP BY s.id
     ORDER BY poin DESC, s.nama ASC`,
    [req.kelasId]
  );
  kirim(res, rows.map((row, index) => ({
    peringkat: index + 1,
    siswaId: row.id,
    nama: row.nama,
    tim: row.tim_default,
    timNama: timSiswa[row.tim_default]?.nama,
    poin: Number(row.poin),
    jumlahLatihan: Number(row.jumlah_latihan),
  })), "Peringkat siswa berhasil dimuat.");
}));

router.use(authGuru);

router.get("/kuis", asyncRoute(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT q.id, q.judul, q.mata_pelajaran, q.bab, q.kelas_sasaran, q.status,
            COUNT(ks.soal_id) AS jumlah_soal
     FROM kuis q LEFT JOIN kuis_soal ks ON ks.kuis_id = q.id
     WHERE q.guru_id = ?
     GROUP BY q.id
     ORDER BY q.diperbarui_pada DESC, q.id DESC`,
    [req.guruId]
  );
  kirim(res, rows.map((row) => ({
    id: row.id,
    judul: row.judul,
    mataPelajaran: row.mata_pelajaran,
    bab: row.bab,
    kelasSasaran: row.kelas_sasaran,
    status: row.status,
    jumlahSoal: Number(row.jumlah_soal),
  })), "Daftar kuis berhasil dimuat.");
}));

router.post("/kuis", asyncRoute(async (req, res) => {
  const judul = String(req.body?.judul || "").trim();
  const mataPelajaran = String(req.body?.mataPelajaran || "").trim();
  const bab = String(req.body?.bab || "").trim();
  const kelasSasaran = String(req.body?.kelasSasaran || "").trim();
  const status = statusKuis(req.body?.status);
  if (!judul || !mataPelajaran || !bab) {
    throw galat(400, "Judul, mata pelajaran, dan bab wajib diisi.");
  }
  if (judul.length > 150 || mataPelajaran.length > 80 || bab.length > 80 || kelasSasaran.length > 10) {
    throw galat(400, "Judul, mata pelajaran, bab, atau kelas sasaran melebihi batas karakter.");
  }
  if (!status) throw galat(400, "Status kuis harus draf atau siap.");
  const [result] = await pool.query(
    `INSERT INTO kuis (guru_id, judul, mata_pelajaran, bab, kelas_sasaran, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [req.guruId, judul, mataPelajaran, bab, kelasSasaran, status]
  );
  kirim(res, { id: result.insertId, judul, mataPelajaran, bab, kelasSasaran, status }, "Kuis berhasil dibuat.", 201);
}));

router.get("/kuis/:id", asyncRoute(async (req, res) => {
  const kuisId = idValid(req.params.id);
  if (!kuisId) throw galat(400, "ID kuis tidak valid.");
  const kuis = await kuisMilikGuru(kuisId, req.guruId);
  if (!kuis) throw galat(404, "Kuis tidak ditemukan.");
  const [rows] = await pool.query(
    `SELECT bs.*, ms.tipe, ms.bloom, ms.kesulitan, ms.pembahasan, ms.jawaban_isian, ks.kuis_id
     FROM kuis_soal ks
     JOIN bank_soal bs ON bs.id = ks.soal_id
     LEFT JOIN metadata_soal ms ON ms.soal_id = bs.id
     WHERE ks.kuis_id = ?
     ORDER BY ks.urutan, bs.id`,
    [kuisId]
  );
  kirim(res, {
    id: kuis.id,
    judul: kuis.judul,
    mataPelajaran: kuis.mata_pelajaran,
    bab: kuis.bab,
    kelasSasaran: kuis.kelas_sasaran,
    status: kuis.status,
    soal: rows.map(mapQuestion),
  }, "Detail kuis berhasil dimuat.");
}));

router.put("/kuis/:id", asyncRoute(async (req, res) => {
  const kuisId = idValid(req.params.id);
  if (!kuisId) throw galat(400, "ID kuis tidak valid.");
  const current = await kuisMilikGuru(kuisId, req.guruId);
  if (!current) throw galat(404, "Kuis tidak ditemukan.");
  const judul = String(req.body?.judul ?? current.judul).trim();
  const mataPelajaran = String(req.body?.mataPelajaran ?? current.mata_pelajaran).trim();
  const bab = String(req.body?.bab ?? current.bab).trim();
  const kelasSasaran = String(req.body?.kelasSasaran ?? current.kelas_sasaran).trim();
  const status = statusKuis(req.body?.status ?? current.status);
  if (!judul || !mataPelajaran || !bab || !status) throw galat(400, "Data kuis tidak valid.");
  if (judul.length > 150 || mataPelajaran.length > 80 || bab.length > 80 || kelasSasaran.length > 10) {
    throw galat(400, "Judul, mata pelajaran, bab, atau kelas sasaran melebihi batas karakter.");
  }
  await pool.query(
    `UPDATE kuis SET judul = ?, mata_pelajaran = ?, bab = ?, kelas_sasaran = ?, status = ?
     WHERE id = ? AND guru_id = ?`,
    [judul, mataPelajaran, bab, kelasSasaran, status, kuisId, req.guruId]
  );
  kirim(res, { id: kuisId, judul, mataPelajaran, bab, kelasSasaran, status }, "Kuis berhasil diperbarui.");
}));

router.delete("/kuis/:id", asyncRoute(async (req, res) => {
  const kuisId = idValid(req.params.id);
  if (!kuisId) throw galat(400, "ID kuis tidak valid.");
  if (!(await kuisMilikGuru(kuisId, req.guruId))) throw galat(404, "Kuis tidak ditemukan.");
  const [usage] = await pool.query("SELECT COUNT(*) AS jumlah FROM sesi_web WHERE kuis_id = ?", [kuisId]);
  if (Number(usage[0].jumlah) > 0) {
    throw galat(409, "Kuis masih dipakai sesi. Hapus atau selesaikan sesi terlebih dahulu.");
  }
  const [practice] = await pool.query("SELECT COUNT(*) AS jumlah FROM latihan WHERE kuis_id = ?", [kuisId]);
  if (Number(practice[0].jumlah) > 0) {
    throw galat(409, "Kuis memiliki riwayat latihan dan tidak dapat dihapus.");
  }
  const [result] = await pool.query("DELETE FROM kuis WHERE id = ? AND guru_id = ?", [kuisId, req.guruId]);
  if (!result.affectedRows) throw galat(404, "Kuis tidak ditemukan.");
  kirim(res, { id: kuisId }, "Kuis berhasil dihapus.");
}));

router.get("/soal", asyncRoute(async (req, res) => {
  const kuisId = req.query.kuisId ? idValid(req.query.kuisId) : null;
  if (req.query.kuisId && !kuisId) throw galat(400, "ID kuis tidak valid.");
  if (kuisId && !(await kuisMilikGuru(kuisId, req.guruId))) throw galat(404, "Kuis tidak ditemukan.");
  const params = [req.guruId];
  let filterKuis = "";
  if (kuisId) {
    filterKuis = "AND ks.kuis_id = ?";
    params.push(kuisId);
  }
  const [rows] = await pool.query(
    `SELECT bs.*, ms.tipe, ms.bloom, ms.kesulitan, ms.pembahasan, ms.jawaban_isian,
            ks.kuis_id
     FROM bank_soal bs
     JOIN (
       SELECT ks.soal_id, MIN(ks.kuis_id) AS kuis_id
       FROM kuis_soal ks
       JOIN kuis q ON q.id = ks.kuis_id
       WHERE q.guru_id = ? ${filterKuis}
       GROUP BY ks.soal_id
     ) ks ON ks.soal_id = bs.id
     LEFT JOIN metadata_soal ms ON ms.soal_id = bs.id
     ORDER BY bs.id DESC`,
    params
  );
  kirim(res, rows.map(mapQuestion), "Daftar soal berhasil dimuat.");
}));

router.post("/soal", asyncRoute(async (req, res) => {
  const kuisId = idValid(req.body?.kuisId);
  if (!kuisId) throw galat(400, "Kuis wajib dipilih.");
  const kuis = await kuisMilikGuru(kuisId, req.guruId);
  if (!kuis) throw galat(404, "Kuis tidak ditemukan.");
  const teks = String(req.body?.teks || "").trim();
  const tipe = String(req.body?.tipe || "pilihan_ganda");
  const bloom = String(req.body?.bloom || "C2").toUpperCase();
  const kesulitan = String(req.body?.kesulitan || "sedang").toLowerCase();
  const durasi = validasiDurasi(req.body?.durasiDetik);
  const poin = validasiPoin(req.body?.poin);
  const pembahasan = String(req.body?.pembahasan || "").trim();
  if (!teks) throw galat(400, "Teks soal wajib diisi.");
  if (!["pilihan_ganda", "benar_salah", "isian"].includes(tipe)) throw galat(400, "Tipe soal tidak valid.");
  if (!["C1", "C2", "C3", "C4", "C5", "C6"].includes(bloom)) throw galat(400, "Level Bloom tidak valid.");
  if (!["mudah", "sedang", "sulit"].includes(kesulitan)) throw galat(400, "Tingkat kesulitan tidak valid.");
  const { opsi, jawabanIsian } = dataJawabanSoal(tipe, req.body || {});

  const conn = await pool.getConnection();
  let soalId;
  try {
    await conn.beginTransaction();
    const [orderRows] = await conn.query(
      "SELECT COALESCE(MAX(urutan), 0) + 1 AS urutan FROM kuis_soal WHERE kuis_id = ?",
      [kuisId]
    );
    const jawabanBenar = hurufOpsi.find((huruf) => opsi[huruf].kunci);
    const [insertResult] = await conn.query(
      `INSERT INTO bank_soal
       (mata_pelajaran, bab, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, kunci_jawaban, poin, durasi_detik)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        kuis.mata_pelajaran,
        kuis.bab,
        teks,
        opsi.A.teks,
        opsi.B.teks,
        opsi.C.teks,
        opsi.D.teks,
        jawabanBenar,
        poin,
        durasi,
      ]
    );
    soalId = insertResult.insertId;
    await conn.query(
      `INSERT INTO metadata_soal
       (soal_id, tipe, bloom, kesulitan, pembahasan, jawaban_isian)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [soalId, tipe, bloom, kesulitan, pembahasan || null, jawabanIsian]
    );
    await conn.query(
      "INSERT INTO kuis_soal (kuis_id, soal_id, urutan) VALUES (?, ?, ?)",
      [kuisId, soalId, orderRows[0].urutan]
    );
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
  kirim(res, await ambilSoal(soalId), "Soal berhasil disimpan.", 201);
}));

router.put("/soal/:id", asyncRoute(async (req, res) => {
  const soalId = idValid(req.params.id);
  const kuisId = idValid(req.body?.kuisId);
  if (!soalId || !kuisId) throw galat(400, "ID soal dan kuis wajib valid.");
  const kuis = await kuisMilikGuru(kuisId, req.guruId);
  if (!kuis) throw galat(404, "Kuis tidak ditemukan.");
  const [owned] = await pool.query(
    `SELECT bs.* FROM bank_soal bs
     JOIN kuis_soal ks ON ks.soal_id = bs.id
     JOIN kuis q ON q.id = ks.kuis_id
     WHERE bs.id = ? AND q.guru_id = ? LIMIT 1`,
    [soalId, req.guruId]
  );
  if (!owned[0]) throw galat(404, "Soal tidak ditemukan.");
  const teks = String(req.body?.teks || "").trim();
  const tipe = String(req.body?.tipe || "pilihan_ganda");
  const bloom = String(req.body?.bloom || "C2").toUpperCase();
  const kesulitan = String(req.body?.kesulitan || "sedang").toLowerCase();
  const durasi = validasiDurasi(req.body?.durasiDetik);
  if (!teks) throw galat(400, "Teks soal wajib diisi.");
  if (!["pilihan_ganda", "benar_salah", "isian"].includes(tipe)) throw galat(400, "Tipe soal tidak valid.");
  if (!["C1", "C2", "C3", "C4", "C5", "C6"].includes(bloom)) throw galat(400, "Level Bloom tidak valid.");
  if (!["mudah", "sedang", "sulit"].includes(kesulitan)) throw galat(400, "Tingkat kesulitan tidak valid.");
  const { opsi, jawabanIsian } = dataJawabanSoal(tipe, req.body || {});
  const answer = hurufOpsi.find((huruf) => opsi[huruf].kunci);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE bank_soal SET mata_pelajaran = ?, bab = ?, pertanyaan = ?,
       pilihan_a = ?, pilihan_b = ?, pilihan_c = ?, pilihan_d = ?, kunci_jawaban = ?, durasi_detik = ?
       WHERE id = ?`,
      [kuis.mata_pelajaran, kuis.bab, teks, opsi.A.teks, opsi.B.teks, opsi.C.teks, opsi.D.teks, answer, durasi, soalId]
    );
    await conn.query(
      `INSERT INTO metadata_soal
       (soal_id, tipe, bloom, kesulitan, pembahasan, jawaban_isian)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (soal_id) DO UPDATE SET tipe = EXCLUDED.tipe, bloom = EXCLUDED.bloom,
         kesulitan = EXCLUDED.kesulitan, pembahasan = EXCLUDED.pembahasan,
         jawaban_isian = EXCLUDED.jawaban_isian`,
      [soalId, tipe, bloom, kesulitan, String(req.body?.pembahasan || "").trim() || null, jawabanIsian]
    );
    await conn.query("UPDATE kuis_soal SET kuis_id = ? WHERE soal_id = ? AND kuis_id IN (SELECT id FROM kuis WHERE guru_id = ?)", [kuisId, soalId, req.guruId]);
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
  kirim(res, await ambilSoal(soalId), "Soal berhasil diperbarui.");
}));

router.delete("/soal/:id", asyncRoute(async (req, res) => {
  const soalId = idValid(req.params.id);
  if (!soalId) throw galat(400, "ID soal tidak valid.");
  const [owned] = await pool.query(
    `SELECT bs.id FROM bank_soal bs
     JOIN kuis_soal ks ON ks.soal_id = bs.id
     JOIN kuis q ON q.id = ks.kuis_id
     WHERE bs.id = ? AND q.guru_id = ? LIMIT 1`,
    [soalId, req.guruId]
  );
  if (!owned[0]) throw galat(404, "Soal tidak ditemukan.");
  const [usage] = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM jawaban_sesi WHERE soal_id = ?) +
       (SELECT COUNT(*) FROM jawaban_latihan WHERE soal_id = ?) AS jumlah`,
    [soalId, soalId]
  );
  if (Number(usage[0].jumlah) > 0) {
    throw galat(409, "Soal sudah dipakai dan memiliki riwayat jawaban, sehingga tidak dapat dihapus.");
  }
  await pool.query(
    `DELETE FROM bank_soal bs
     WHERE bs.id = ? AND EXISTS (
       SELECT 1
       FROM kuis_soal ks
       JOIN kuis q ON q.id = ks.kuis_id
       WHERE ks.soal_id = bs.id AND q.guru_id = ?
     )`,
    [soalId, req.guruId]
  );
  kirim(res, { id: soalId }, "Soal berhasil dihapus.");
}));

router.get("/kelas", asyncRoute(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT k.id, k.nama, k.tahun_ajaran, k.kode_gabung, COUNT(s.id) AS jumlah_siswa
     FROM kelas k LEFT JOIN siswa s ON s.kelas_id = k.id
     WHERE k.guru_id = ?
     GROUP BY k.id ORDER BY k.id DESC`,
    [req.guruId]
  );
  kirim(res, rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    tahunAjaran: row.tahun_ajaran,
    kodeGabung: row.kode_gabung,
    jumlahSiswa: Number(row.jumlah_siswa),
  })), "Daftar kelas berhasil dimuat.");
}));

router.post("/kelas", asyncRoute(async (req, res) => {
  const nama = String(req.body?.nama || "").trim();
  const tahunAjaran = String(req.body?.tahunAjaran || "").trim();
  if (!nama || !tahunAjaran) throw galat(400, "Nama kelas dan tahun ajaran wajib diisi.");
  if (nama.length > 40 || tahunAjaran.length > 20) {
    throw galat(400, "Nama kelas maksimal 40 karakter dan tahun ajaran maksimal 20 karakter.");
  }
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const kodeGabung = await buatKodeGabung(conn);
    const [result] = await conn.query(
      "INSERT INTO kelas (guru_id, nama, tahun_ajaran, kode_gabung) VALUES (?, ?, ?, ?)",
      [req.guruId, nama, tahunAjaran, kodeGabung]
    );
    await conn.commit();
    kirim(res, { id: result.insertId, nama, tahunAjaran, kodeGabung, jumlahSiswa: 0 }, "Kelas berhasil dibuat.", 201);
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}));

router.put("/kelas/:id", asyncRoute(async (req, res) => {
  const kelasId = idValid(req.params.id);
  if (!kelasId) throw galat(400, "ID kelas tidak valid.");
  const kelas = await kelasMilikGuru(kelasId, req.guruId);
  if (!kelas) throw galat(404, "Kelas tidak ditemukan.");
  const nama = String(req.body?.nama ?? kelas.nama).trim();
  const tahunAjaran = String(req.body?.tahunAjaran ?? kelas.tahun_ajaran).trim();
  if (!nama || !tahunAjaran) throw galat(400, "Nama kelas dan tahun ajaran wajib diisi.");
  if (nama.length > 40 || tahunAjaran.length > 20) {
    throw galat(400, "Nama kelas maksimal 40 karakter dan tahun ajaran maksimal 20 karakter.");
  }
  await pool.query("UPDATE kelas SET nama = ?, tahun_ajaran = ? WHERE id = ?", [nama, tahunAjaran, kelasId]);
  kirim(res, { id: kelasId, nama, tahunAjaran, kodeGabung: kelas.kode_gabung }, "Kelas berhasil diperbarui.");
}));

router.delete("/kelas/:id", asyncRoute(async (req, res) => {
  const kelasId = idValid(req.params.id);
  if (!kelasId) throw galat(400, "ID kelas tidak valid.");
  const kelas = await kelasMilikGuru(kelasId, req.guruId);
  if (!kelas) throw galat(404, "Kelas tidak ditemukan.");
  const [sessions] = await pool.query(
    "SELECT COUNT(*) AS jumlah FROM sesi_web WHERE kelas_id = ?",
    [kelasId]
  );
  if (Number(sessions[0].jumlah) > 0) {
    throw galat(409, "Kelas masih terhubung ke sesi permainan dan belum dapat dihapus.");
  }
  const [practiceHistory] = await pool.query(
    `SELECT COUNT(*) AS jumlah FROM latihan l
     JOIN siswa s ON s.id = l.siswa_id
     WHERE s.kelas_id = ?`,
    [kelasId]
  );
  if (Number(practiceHistory[0].jumlah) > 0) {
    throw galat(409, "Kelas memiliki riwayat latihan siswa dan belum dapat dihapus.");
  }
  await pool.query("DELETE FROM kelas WHERE id = ? AND guru_id = ?", [kelasId, req.guruId]);
  kirim(res, { id: kelasId }, "Kelas berhasil dihapus.");
}));

router.get("/kelas/:id/siswa", asyncRoute(async (req, res) => {
  const kelasId = idValid(req.params.id);
  if (!kelasId) throw galat(400, "ID kelas tidak valid.");
  if (!(await kelasMilikGuru(kelasId, req.guruId))) throw galat(404, "Kelas tidak ditemukan.");
  const [rows] = await pool.query(
    "SELECT id, nama, nis, tim_default, login_terakhir FROM siswa WHERE kelas_id = ? ORDER BY nama, id",
    [kelasId]
  );
  kirim(res, rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    nis: row.nis,
    timDefault: row.tim_default,
    tim: timSiswa[row.tim_default],
    loginTerakhir: row.login_terakhir,
  })), "Daftar siswa berhasil dimuat.");
}));

router.post("/kelas/:id/siswa/:siswaId/kode-login", asyncRoute(async (req, res) => {
  const kelasId = idValid(req.params.id);
  const siswaId = idValid(req.params.siswaId);
  if (!kelasId || !siswaId) throw galat(400, "ID kelas atau siswa tidak valid.");
  if (!(await kelasMilikGuru(kelasId, req.guruId))) throw galat(404, "Kelas tidak ditemukan.");
  const [students] = await pool.query(
    "SELECT id, nama FROM siswa WHERE id = ? AND kelas_id = ? LIMIT 1",
    [siswaId, kelasId]
  );
  if (!students[0]) throw galat(404, "Siswa tidak ditemukan di kelas ini.");

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [lockedStudents] = await conn.query(
      "SELECT id FROM siswa WHERE id = ? AND kelas_id = ? FOR UPDATE",
      [siswaId, kelasId]
    );
    if (!lockedStudents[0]) throw galat(404, "Siswa tidak ditemukan di kelas ini.");
    await conn.query(
      "UPDATE kode_login_siswa SET digunakan_pada = NOW() WHERE siswa_id = ? AND digunakan_pada IS NULL",
      [siswaId]
    );
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const code = String(randomInt(100000, 1000000));
      try {
        await conn.query(
          `INSERT INTO kode_login_siswa (siswa_id, kode_hash, berlaku_sampai)
           VALUES (?, ?, NOW() + INTERVAL '60 seconds')`,
          [siswaId, hashKodeRedeem(code)]
        );
        await conn.commit();
        kirim(res, {
          kodeRedeem: code,
          namaSiswa: students[0].nama,
          berlakuDalamDetik: 60,
        }, "Kode masuk siswa siap digunakan selama 60 detik.", 201);
        return;
      } catch (error) {
        if (error.code !== "ER_DUP_ENTRY") throw error;
      }
    }
    throw galat(500, "Gagal membuat kode masuk unik. Coba lagi.");
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}));

router.post("/kelas/:id/siswa", asyncRoute(async (req, res) => {
  const kelasId = idValid(req.params.id);
  if (!kelasId) throw galat(400, "ID kelas tidak valid.");
  if (!(await kelasMilikGuru(kelasId, req.guruId))) throw galat(404, "Kelas tidak ditemukan.");
  const nama = String(req.body?.nama || "").trim();
  const nis = String(req.body?.nis || "").trim();
  const team = String(req.body?.timDefault || "A").toUpperCase();
  if (!nama || !nis) throw galat(400, "Nama siswa dan NIS wajib diisi.");
  if (nama.length > 100 || nis.length > 20) {
    throw galat(400, "Nama siswa maksimal 100 karakter dan NIS maksimal 20 karakter.");
  }
  if (!timSiswa[team]) throw galat(400, "Tim default harus A, B, C, atau D.");
  const [result] = await pool.query(
    "INSERT INTO siswa (kelas_id, nama, nis, tim_default) VALUES (?, ?, ?, ?)",
    [kelasId, nama, nis, team]
  );
  kirim(res, { id: result.insertId, kelasId, nama, nis, timDefault: team, tim: timSiswa[team] }, "Siswa berhasil ditambahkan.", 201);
}));

router.put("/siswa/:id", asyncRoute(async (req, res) => {
  const siswaId = idValid(req.params.id);
  if (!siswaId) throw galat(400, "ID siswa tidak valid.");
  const [rows] = await pool.query(
    `SELECT s.* FROM siswa s JOIN kelas k ON k.id = s.kelas_id
     WHERE s.id = ? AND k.guru_id = ? LIMIT 1`,
    [siswaId, req.guruId]
  );
  if (!rows[0]) throw galat(404, "Siswa tidak ditemukan.");
  const nama = String(req.body?.nama ?? rows[0].nama).trim();
  const nis = String(req.body?.nis ?? rows[0].nis).trim();
  const team = String(req.body?.timDefault ?? rows[0].tim_default).toUpperCase();
  if (!nama || !nis) throw galat(400, "Nama siswa dan NIS wajib diisi.");
  if (nama.length > 100 || nis.length > 20) {
    throw galat(400, "Nama siswa maksimal 100 karakter dan NIS maksimal 20 karakter.");
  }
  if (!timSiswa[team]) throw galat(400, "Tim default harus A, B, C, atau D.");
  await pool.query("UPDATE siswa SET nama = ?, nis = ?, tim_default = ? WHERE id = ?", [nama, nis, team, siswaId]);
  kirim(res, { id: siswaId, kelasId: rows[0].kelas_id, nama, nis, timDefault: team, tim: timSiswa[team] }, "Data siswa berhasil diperbarui.");
}));

router.delete("/siswa/:id", asyncRoute(async (req, res) => {
  const siswaId = idValid(req.params.id);
  if (!siswaId) throw galat(400, "ID siswa tidak valid.");
  const [result] = await pool.query(
    `DELETE FROM siswa s
     USING kelas k
     WHERE s.kelas_id = k.id AND s.id = ? AND k.guru_id = ?`,
    [siswaId, req.guruId]
  );
  if (!result.affectedRows) throw galat(404, "Siswa tidak ditemukan.");
  kirim(res, { id: siswaId }, "Siswa berhasil dihapus.");
}));

router.get("/sesi", asyncRoute(async (req, res) => {
  const status = String(req.query.status || "").trim();
  const params = [req.guruId];
  let filterStatus = "";
  if (status) {
    filterStatus = "AND sg.status = ?";
    params.push(status);
  }
  const [rows] = await pool.query(
    `SELECT sg.id, sg.kode_pin, sg.judul_sesi, sg.status, sg.dibuat_pada,
            sw.kuis_id, sw.kelas_id, sw.template, sw.mode, sw.jadwal,
            q.judul AS kuis, k.nama AS kelas
     FROM sesi_web sw
     JOIN sesi_game sg ON sg.id = sw.sesi_id
     JOIN kuis q ON q.id = sw.kuis_id
     JOIN kelas k ON k.id = sw.kelas_id
     WHERE sw.guru_id = ? ${filterStatus}
     ORDER BY sg.id DESC`,
    params
  );
  kirim(res, rows.map((row) => ({
    id: row.id,
    nama: row.judul_sesi,
    kodeRoom: row.kode_pin,
    kuisId: row.kuis_id,
    kuis: row.kuis,
    kelasId: row.kelas_id,
    kelas: row.kelas,
    template: row.template,
    mode: row.mode,
    status: row.status,
    jadwal: row.jadwal,
    dibuatPada: row.dibuat_pada,
  })), "Daftar sesi berhasil dimuat.");
}));

router.post("/sesi", asyncRoute(async (req, res) => {
  const kuisId = idValid(req.body?.kuisId);
  const kelasId = idValid(req.body?.kelasId);
  if (!kuisId || !kelasId) throw galat(400, "Kuis dan kelas wajib dipilih.");
  const kuis = await kuisMilikGuru(kuisId, req.guruId);
  const kelas = await kelasMilikGuru(kelasId, req.guruId);
  if (!kuis || !kelas) throw galat(404, "Kuis atau kelas tidak ditemukan.");
  const template = String(req.body?.template || "rebut_sawah").toLowerCase();
  const mode = String(req.body?.mode || "latihan").toLowerCase();
  if (template === "speed_clash") {
    throw galat(501, "Template Speed Clash belum didukung backend ini; gunakan rebut_sawah.");
  }
  if (template !== "rebut_sawah") throw galat(400, "Template game tidak valid.");
  if (!["latihan", "arena"].includes(mode)) throw galat(400, "Mode permainan tidak valid.");
  const [unsupportedQuestions] = await pool.query(
    `SELECT COUNT(*) AS jumlah
     FROM kuis_soal ks
     LEFT JOIN metadata_soal ms ON ms.soal_id = ks.soal_id
     WHERE ks.kuis_id = ? AND COALESCE(ms.tipe, 'pilihan_ganda') <> 'pilihan_ganda'`,
    [kuisId]
  );
  if (Number(unsupportedQuestions[0].jumlah) > 0) {
    throw galat(400, "Rebut Sawah saat ini hanya mendukung soal pilihan ganda.");
  }
  const judul = String(req.body?.nama || req.body?.judul || kuis.judul).trim();
  const jadwalInput = req.body?.jadwal;
  const scheduledAt = jadwalInput ? new Date(jadwalInput) : null;
  if (scheduledAt && Number.isNaN(scheduledAt.getTime())) {
    throw galat(400, "Format jadwal tidak valid.");
  }
  const jadwal = scheduledAt
    ? scheduledAt.toISOString().slice(0, 19).replace("T", " ")
    : null;
  const statusSesi = scheduledAt && scheduledAt.getTime() > Date.now()
    ? "menunggu"
    : "berlangsung";
  const gameSession = await buatSesiArena({
    judulSesi: judul,
    mataPelajaran: kuis.mata_pelajaran,
    namaTimList: req.body?.namaTimList,
    kuisId,
    statusSesi,
  });
  try {
    await pool.query(
      "INSERT INTO sesi_web (sesi_id, guru_id, kuis_id, kelas_id, template, mode, jadwal) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        gameSession.id,
        req.guruId,
        kuisId,
        kelasId,
        template,
        mode,
        jadwal,
      ]
    );
  } catch (error) {
    await pool.query("DELETE FROM sesi_game WHERE id = ?", [gameSession.id]);
    throw error;
  }
  kirim(res, {
    id: gameSession.id,
    nama: gameSession.judulSesi,
    kodeRoom: gameSession.kodePin,
    kuisId,
    kelasId,
    template,
    mode,
    status: gameSession.status,
  }, "Sesi berhasil dibuat.", 201);
}));

router.put("/sesi/:id", asyncRoute(async (req, res) => {
  const sesiId = idValid(req.params.id);
  if (!sesiId) throw galat(400, "ID sesi tidak valid.");
  const [rows] = await pool.query(
    `SELECT sw.*, sg.judul_sesi FROM sesi_web sw
     JOIN sesi_game sg ON sg.id = sw.sesi_id
     WHERE sw.sesi_id = ? AND sw.guru_id = ? LIMIT 1`,
    [sesiId, req.guruId]
  );
  if (!rows[0]) throw galat(404, "Sesi tidak ditemukan.");
  const nama = String(req.body?.nama ?? rows[0].judul_sesi).trim();
  const status = String(req.body?.status || "").toLowerCase();
  if (!nama) throw galat(400, "Nama sesi wajib diisi.");
  if (status && !["menunggu", "berlangsung", "selesai"].includes(status)) {
    throw galat(400, "Status sesi tidak valid.");
  }
  await pool.query(
    `UPDATE sesi_game SET judul_sesi = ?, status = COALESCE(?, status) WHERE id = ?`,
    [nama, status || null, sesiId]
  );
  await pool.query(
    "UPDATE sesi_web SET jadwal = ? WHERE sesi_id = ?",
    [req.body?.jadwal ?? rows[0].jadwal, sesiId]
  );
  kirim(res, { id: sesiId, nama, status: status || undefined, jadwal: req.body?.jadwal ?? rows[0].jadwal }, "Sesi berhasil diperbarui.");
}));

router.delete("/sesi/:id", asyncRoute(async (req, res) => {
  const sesiId = idValid(req.params.id);
  if (!sesiId) throw galat(400, "ID sesi tidak valid.");
  const [rows] = await pool.query(
    "SELECT sesi_id FROM sesi_web WHERE sesi_id = ? AND guru_id = ? LIMIT 1",
    [sesiId, req.guruId]
  );
  if (!rows[0]) throw galat(404, "Sesi tidak ditemukan.");
  const [answers] = await pool.query("SELECT COUNT(*) AS jumlah FROM jawaban_sesi WHERE sesi_id = ?", [sesiId]);
  if (Number(answers[0].jumlah) > 0) throw galat(409, "Sesi memiliki riwayat jawaban dan tidak dapat dihapus.");
  await pool.query("DELETE FROM sesi_game WHERE id = ?", [sesiId]);
  kirim(res, { id: sesiId }, "Sesi berhasil dihapus.");
}));

router.get("/laporan/kelas/:id", asyncRoute(async (req, res) => {
  const kelasId = idValid(req.params.id);
  if (!kelasId) throw galat(400, "ID kelas tidak valid.");
  if (!(await kelasMilikGuru(kelasId, req.guruId))) throw galat(404, "Kelas tidak ditemukan.");
  const [rows] = await pool.query(
    `SELECT jawaban.bloom,
            ROUND(AVG(jawaban.benar) * 100) AS persen_benar,
            COUNT(*) AS jumlah_jawaban
     FROM (
       SELECT COALESCE(ms.bloom, 'C2') AS bloom, j.benar
       FROM jawaban_sesi j
       JOIN sesi_web sw ON sw.sesi_id = j.sesi_id
       LEFT JOIN metadata_soal ms ON ms.soal_id = j.soal_id
       WHERE sw.kelas_id = ?
       UNION ALL
       SELECT COALESCE(ms.bloom, 'C2') AS bloom, j.benar
       FROM jawaban_latihan j
       JOIN latihan l ON l.id = j.latihan_id
       JOIN siswa s ON s.id = l.siswa_id
       LEFT JOIN metadata_soal ms ON ms.soal_id = j.soal_id
       WHERE s.kelas_id = ?
     ) AS jawaban
     GROUP BY jawaban.bloom
     ORDER BY bloom`,
    [kelasId, kelasId]
  );
  kirim(res, rows.map((row) => ({
    bloom: row.bloom,
    persenBenar: Number(row.persen_benar) || 0,
    jumlahJawaban: Number(row.jumlah_jawaban),
  })), "Laporan kelas berhasil dimuat.");
}));

router.get("/auth/profil", asyncRoute(async (req, res) => {
  const [rows] = await pool.query(
    "SELECT id, nama, email, mata_pelajaran, sekolah FROM guru WHERE id = ?",
    [req.guruId]
  );
  if (!rows[0]) throw galat(404, "Profil guru tidak ditemukan.");
  kirim(res, {
    id: rows[0].id,
    nama: rows[0].nama,
    email: rows[0].email,
    mataPelajaran: rows[0].mata_pelajaran,
    sekolah: rows[0].sekolah,
  }, "Profil guru berhasil dimuat.");
}));

router.post("/auth/pairing", asyncRoute(async (req, res) => {
  const nama = String(req.body?.nama || "").trim();
  const kodePairing = String(req.body?.kodePairing || "").trim().toUpperCase();
  if (!nama || nama.length > 80 || !/^[A-Z0-9-]{4,10}$/.test(kodePairing)) {
    throw galat(400, "Nama smartboard maksimal 80 karakter dan kode pairing harus 4-10 karakter.");
  }
  try {
    const [result] = await pool.query(
      "INSERT INTO smartboard (guru_id, nama, kode_pairing, terakhir_aktif) VALUES (?, ?, ?, NOW())",
      [req.guruId, nama, kodePairing]
    );
    kirim(res, { id: result.insertId, nama, kodePairing, terhubung: true }, "Smartboard berhasil dihubungkan.", 201);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") throw galat(409, "Kode pairing sudah digunakan.");
    throw error;
  }
}));

router.get("/smartboard", asyncRoute(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT id, nama, kode_pairing, terakhir_aktif
     FROM smartboard WHERE guru_id = ? ORDER BY id DESC`,
    [req.guruId]
  );
  kirim(res, rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    kodePairing: row.kode_pairing,
    terakhirAktif: row.terakhir_aktif,
    terhubung: Boolean(row.terakhir_aktif),
  })), "Daftar smartboard berhasil dimuat.");
}));

router.delete("/smartboard/:id", asyncRoute(async (req, res) => {
  const boardId = idValid(req.params.id);
  if (!boardId) throw galat(400, "ID smartboard tidak valid.");
  const [result] = await pool.query(
    "DELETE FROM smartboard WHERE id = ? AND guru_id = ?",
    [boardId, req.guruId]
  );
  if (!result.affectedRows) throw galat(404, "Smartboard tidak ditemukan.");
  kirim(res, { id: boardId }, "Smartboard berhasil diputuskan.");
}));

export default router;
