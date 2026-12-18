import pool from "./db.js";

const DAFTAR_PETAK_NUSANTARA = [
  { indeks: 0, nama: "Markas Komering", tipe: "markas", pengganda: 1 },
  { indeks: 1, nama: "Pematang Utara", tipe: "sawah", pengganda: 1 },
  { indeks: 2, nama: "Terusan Irigasi", tipe: "sawah", pengganda: 1 },
  { indeks: 3, nama: "Tanggul Barat", tipe: "sawah", pengganda: 1 },
  { indeks: 4, nama: "Markas Ogan", tipe: "markas", pengganda: 1 },
  { indeks: 5, nama: "Kebun Talas", tipe: "sawah", pengganda: 1 },
  { indeks: 6, nama: "Saung Ilmu", tipe: "sawah", pengganda: 1 },
  { indeks: 7, nama: "Balai Desa", tipe: "bonus", pengganda: 1 },
  { indeks: 8, nama: "Gardu Tani", tipe: "sawah", pengganda: 1 },
  { indeks: 9, nama: "Bendungan Mini", tipe: "sawah", pengganda: 1 },
  { indeks: 10, nama: "Ladang Jagung", tipe: "sawah", pengganda: 1 },
  { indeks: 11, nama: "Kincir Air", tipe: "sawah", pengganda: 1 },
  { indeks: 12, nama: "Lumbung Ilmu", tipe: "lumbung_ilmu", pengganda: 2 },
  { indeks: 13, nama: "Jembatan Bambu", tipe: "sawah", pengganda: 1 },
  { indeks: 14, nama: "Padepokan", tipe: "sawah", pengganda: 1 },
  { indeks: 15, nama: "Pasar Tani", tipe: "sawah", pengganda: 1 },
  { indeks: 16, nama: "Telaga Hijau", tipe: "sawah", pengganda: 1 },
  { indeks: 17, nama: "Pendopo Belajar", tipe: "bonus", pengganda: 1 },
  { indeks: 18, nama: "Kebun Kopi", tipe: "sawah", pengganda: 1 },
  { indeks: 19, nama: "Pematang Selatan", tipe: "sawah", pengganda: 1 },
  { indeks: 20, nama: "Markas Musi", tipe: "markas", pengganda: 1 },
  { indeks: 21, nama: "Dermaga Perahu", tipe: "sawah", pengganda: 1 },
  { indeks: 22, nama: "Sungai Jernih", tipe: "sawah", pengganda: 1 },
  { indeks: 23, nama: "Bukit Hijau", tipe: "sawah", pengganda: 1 },
  { indeks: 24, nama: "Markas Lematang", tipe: "markas", pengganda: 1 },
];

const TIM_DEFAULT = [
  { nama: "Tim Komering", ikon: "🌾", warna: "#15803d", urutan: 1, posisiPetak: 0 },
  { nama: "Tim Ogan", ikon: "🌊", warna: "#0284c7", urutan: 2, posisiPetak: 4 },
  { nama: "Tim Musi", ikon: "⛵", warna: "#d97706", urutan: 3, posisiPetak: 20 },
  { nama: "Tim Lematang", ikon: "🏔️", warna: "#b91c1c", urutan: 4, posisiPetak: 24 },
];

const POIN_PETAK_ACAK = [50, 75, 100, 125, 150, 175, 200, 250];

function acakPoinPetak() {
  return POIN_PETAK_ACAK[Math.floor(Math.random() * POIN_PETAK_ACAK.length)];
}

function acakArray(items) {
  const salinan = [...items];
  for (let i = salinan.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [salinan[i], salinan[j]] = [salinan[j], salinan[i]];
  }
  return salinan;
}

function buatGalat(statusCode, pesan) {
  const err = new Error(pesan);
  err.statusCode = statusCode;
  return err;
}

export function normalisasiPin(kodePin) {
  return String(kodePin || "").replace(/\s+/g, "").trim();
}

function mapSoal(row, sertakanKunci = true) {
  const hasil = {
    id: row.id,
    mataPelajaran: row.mata_pelajaran,
    bab: row.bab,
    pertanyaan: row.pertanyaan,
    pilihanA: row.pilihan_a,
    pilihanB: row.pilihan_b,
    pilihanC: row.pilihan_c,
    pilihanD: row.pilihan_d,
    poin: row.poin,
    durasiDetik: row.durasi_detik,
    dibuatPada: row.dibuat_pada,
    diperbaruiPada: row.diperbarui_pada,
  };
  if (sertakanKunci) {
    hasil.kunciJawaban = row.kunci_jawaban;
  }
  return hasil;
}

function mapTim(row) {
  return {
    id: row.id,
    sesiId: row.sesi_id,
    namaTim: row.nama_tim,
    ikon: row.ikon,
    warna: row.warna,
    urutan: row.urutan,
    posisiPetak: row.posisi_petak,
    skor: row.skor,
    jumlahPetak: row.jumlah_petak,
  };
}

function mapPetak(row) {
  return {
    id: row.id,
    sesiId: row.sesi_id,
    indeksPetak: row.indeks_petak,
    namaPetak: row.nama_petak,
    tipePetak: row.tipe_petak,
    penggandaPoin: row.pengganda_poin,
    pemilikTimId: row.pemilik_tim_id,
    pemilikNamaTim: row.pemilik_nama_tim || null,
    pemilikWarna: row.pemilik_warna || null,
    pemilikIkon: row.pemilik_ikon || null,
    soalId: row.soal_id,
    poinSoal: row.poin_petak || row.poin_soal || 100,
    mataPelajaran: row.mata_pelajaran || null,
    bab: row.bab || null,
    sudahDijawab: Boolean(row.sudah_dijawab),
  };
}

function mapPeserta(row) {
  return {
    id: row.id,
    sesiId: row.sesi_id,
    timId: row.tim_id,
    namaTim: row.nama_tim || null,
    warnaTim: row.warna_tim || null,
    ikonTim: row.ikon_tim || null,
    namaSiswa: row.nama_siswa,
    skorIndividu: row.skor_individu,
    jawabanBenar: row.jawaban_benar,
    totalJawaban: row.total_jawaban,
    bergabungPada: row.bergabung_pada,
  };
}

async function generatePinUnik(conn) {
  for (let i = 0; i < 15; i += 1) {
    const pin = String(Math.floor(100000 + Math.random() * 900000));
    const [existing] = await conn.query(
      "SELECT id FROM sesi_game WHERE kode_pin = ? LIMIT 1",
      [pin]
    );
    if (existing.length === 0) {
      return pin;
    }
  }
  throw buatGalat(500, "Gagal menghasilkan Kode PIN unik. Coba lagi.");
}

async function cariTimBerikutnya(conn, sesiId, timSaatIniId) {
  const [timList] = await conn.query(
    "SELECT id, urutan FROM tim_sesi WHERE sesi_id = ? ORDER BY urutan ASC, id ASC",
    [sesiId]
  );
  if (timList.length === 0) return null;
  const idx = timList.findIndex((t) => t.id === Number(timSaatIniId));
  if (idx === -1) return timList[0].id;
  return timList[(idx + 1) % timList.length].id;
}

export async function semuaSoal({ mataPelajaran, bab } = {}) {
  const kondisi = [];
  const params = [];

  if (mataPelajaran && mataPelajaran !== "Semua") {
    kondisi.push("mata_pelajaran = ?");
    params.push(mataPelajaran);
  }
  if (bab && bab !== "Semua") {
    kondisi.push("bab = ?");
    params.push(bab);
  }

  const whereClause = kondisi.length > 0 ? `WHERE ${kondisi.join(" AND ")}` : "";
  const [rows] = await pool.query(
    `SELECT id, mata_pelajaran, bab, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d,
            kunci_jawaban, poin, durasi_detik, dibuat_pada, diperbarui_pada
     FROM bank_soal ${whereClause}
     ORDER BY mata_pelajaran ASC, bab ASC, id ASC`,
    params
  );

  return rows.map((row) => mapSoal(row, true));
}

export async function tambahSoal(data) {
  const mataPelajaran = String(data.mataPelajaran || "").trim();
  const bab = String(data.bab || "").trim();
  const pertanyaan = String(data.pertanyaan || "").trim();
  const pilihanA = String(data.pilihanA || "").trim();
  const pilihanB = String(data.pilihanB || "").trim();
  const pilihanC = String(data.pilihanC || "").trim();
  const pilihanD = String(data.pilihanD || "").trim();
  const kunciJawaban = String(data.kunciJawaban || "").trim().toUpperCase();
  const poin = Number(data.poin) || 100;
  const durasiDetik = Number(data.durasiDetik) || 30;

  if (!mataPelajaran || !bab || !pertanyaan || !pilihanA || !pilihanB || !pilihanC || !pilihanD) {
    throw buatGalat(400, "Semua kolom soal (mata pelajaran, bab, pertanyaan, pilihan A-D) wajib diisi.");
  }
  if (!["A", "B", "C", "D"].includes(kunciJawaban)) {
    throw buatGalat(400, "Kunci jawaban harus berupa A, B, C, atau D.");
  }
  if (poin < 10 || poin > 1000) {
    throw buatGalat(400, "Poin soal harus antara 10 sampai 1000.");
  }
  if (durasiDetik < 5 || durasiDetik > 180) {
    throw buatGalat(400, "Durasi soal harus antara 5 sampai 180 detik.");
  }

  const [result] = await pool.query(
    `INSERT INTO bank_soal
      (mata_pelajaran, bab, pertanyaan, pilihan_a, pilihan_b, pilihan_c, pilihan_d, kunci_jawaban, poin, durasi_detik)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [mataPelajaran, bab, pertanyaan, pilihanA, pilihanB, pilihanC, pilihanD, kunciJawaban, poin, durasiDetik]
  );

  const [rows] = await pool.query("SELECT * FROM bank_soal WHERE id = ?", [result.insertId]);
  return mapSoal(rows[0], true);
}

export async function hapusSoal(id) {
  const [result] = await pool.query("DELETE FROM bank_soal WHERE id = ?", [Number(id)]);
  if (result.affectedRows === 0) {
    throw buatGalat(404, "Soal tidak ditemukan.");
  }
  return { terhapus: true, id: Number(id) };
}

export async function semuaSesi() {
  const [sesiRows] = await pool.query(
    `SELECT id, kode_pin, judul_sesi, mata_pelajaran, status, giliran_tim_id,
            soal_aktif_id, petak_aktif, dibuat_pada, diperbarui_pada
     FROM sesi_game
     ORDER BY id DESC`
  );

  if (sesiRows.length === 0) return [];

  const [timRows] = await pool.query(
    "SELECT * FROM tim_sesi ORDER BY sesi_id DESC, urutan ASC"
  );
  const [pesertaCountRows] = await pool.query(
    "SELECT sesi_id, COUNT(*) AS jumlah_peserta FROM peserta_game GROUP BY sesi_id"
  );

  const timMap = new Map();
  for (const row of timRows) {
    if (!timMap.has(row.sesi_id)) timMap.set(row.sesi_id, []);
    timMap.get(row.sesi_id).push(mapTim(row));
  }

  const pesertaCountMap = new Map(
    pesertaCountRows.map((r) => [r.sesi_id, Number(r.jumlah_peserta)])
  );

  return sesiRows.map((s) => ({
    id: s.id,
    kodePin: s.kode_pin,
    judulSesi: s.judul_sesi,
    mataPelajaran: s.mata_pelajaran || "Semua Mapel",
    status: s.status,
    giliranTimId: s.giliran_tim_id,
    soalAktifId: s.soal_aktif_id,
    petakAktif: s.petak_aktif,
    jumlahPeserta: pesertaCountMap.get(s.id) || 0,
    tim: timMap.get(s.id) || [],
    dibuatPada: s.dibuat_pada,
  }));
}

export async function buatSesiArena({
  judulSesi,
  mataPelajaran,
  namaTimList,
  kuisId = null,
  statusSesi = "berlangsung",
}) {
  const judul = String(judulSesi || "").trim() || "Arena Kuis DOLAN Nusantara";
  const mapel = String(mataPelajaran || "").trim() || "Semua Mapel";
  const status = ["menunggu", "berlangsung", "selesai"].includes(statusSesi)
    ? statusSesi
    : "berlangsung";

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let soalRows;
    if (kuisId) {
      [soalRows] = await conn.query(
        `SELECT bs.id
         FROM bank_soal bs
         JOIN kuis_soal ks ON ks.soal_id = bs.id
         WHERE ks.kuis_id = ?
         ORDER BY ks.urutan ASC, bs.id ASC`,
        [Number(kuisId)]
      );
    } else if (mapel && mapel !== "Semua Mapel" && mapel !== "Semua") {
      [soalRows] = await conn.query(
        "SELECT id FROM bank_soal WHERE mata_pelajaran = ? ORDER BY id ASC",
        [mapel]
      );
    } else {
      [soalRows] = await conn.query("SELECT id FROM bank_soal ORDER BY id ASC");
    }

    if (soalRows.length === 0) {
      throw buatGalat(400, "Bank soal untuk mata pelajaran ini masih kosong. Tambahkan soal terlebih dahulu.");
    }

    const kodePin = await generatePinUnik(conn);
    const [sesiResult] = await conn.query(
      `INSERT INTO sesi_game (kode_pin, judul_sesi, mata_pelajaran, status)
       VALUES (?, ?, ?, ?)`,
      [kodePin, judul, mapel, status]
    );
    const sesiId = sesiResult.insertId;

    const timDipakai = [];
    for (let i = 0; i < TIM_DEFAULT.length; i += 1) {
      const def = TIM_DEFAULT[i];
      const namaCustom = Array.isArray(namaTimList) && namaTimList[i]
        ? String(namaTimList[i]).trim()
        : def.nama;
      const namaTim = namaCustom || def.nama;

      const [timResult] = await conn.query(
        `INSERT INTO tim_sesi (sesi_id, nama_tim, ikon, warna, urutan, posisi_petak, skor, jumlah_petak)
         VALUES (?, ?, ?, ?, ?, ?, 100, 1)`,
        [sesiId, namaTim, def.ikon, def.warna, def.urutan, def.posisiPetak]
      );
      timDipakai.push({
        id: timResult.insertId,
        namaTim,
        posisiPetak: def.posisiPetak,
      });
    }

    await conn.query("UPDATE sesi_game SET giliran_tim_id = ? WHERE id = ?", [
      timDipakai[0].id,
      sesiId,
    ]);

    const markasByIndeks = new Map(timDipakai.map((t) => [t.posisiPetak, t]));
    const soalAcak = acakArray(soalRows);
    let soalIndex = 0;

    for (const petak of DAFTAR_PETAK_NUSANTARA) {
      const pemilikMarkas = markasByIndeks.get(petak.indeks);
      let namaPetak = petak.nama;
      let soalId = null;
      let pemilikTimId = null;
      let sudahDijawab = 0;
      let poinPetak = 100;

      if (pemilikMarkas) {
        namaPetak = `Markas ${pemilikMarkas.namaTim.replace(/^Tim\s+/i, "")}`;
        pemilikTimId = pemilikMarkas.id;
        sudahDijawab = 1;
      } else {
        soalId = soalAcak[soalIndex % soalAcak.length].id;
        soalIndex += 1;
        poinPetak = acakPoinPetak();
      }

      await conn.query(
        `INSERT INTO petak_arena
          (sesi_id, indeks_petak, nama_petak, tipe_petak, pengganda_poin, poin_petak, pemilik_tim_id, soal_id, sudah_dijawab)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          sesiId,
          petak.indeks,
          namaPetak,
          petak.tipe,
          petak.pengganda,
          poinPetak,
          pemilikTimId,
          soalId,
          sudahDijawab,
        ]
      );
    }

    await conn.commit();
    return detailSesi(sesiId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function detailSesi(pinOrId) {
  const kunci = normalisasiPin(pinOrId);
  const [sesiRows] = await pool.query(
    `SELECT s.*, FLOOR(EXTRACT(EPOCH FROM (NOW() - s.soal_dibuka_pada)))::int AS detik_berjalan
     FROM sesi_game s
     WHERE s.kode_pin = ? OR s.id = ?
     LIMIT 1`,
    [kunci, Number(kunci) || 0]
  );

  if (sesiRows.length === 0) {
    throw buatGalat(404, "Sesi game dengan PIN atau ID tersebut tidak ditemukan.");
  }

  const s = sesiRows[0];

  const [timRows] = await pool.query(
    "SELECT * FROM tim_sesi WHERE sesi_id = ? ORDER BY urutan ASC, id ASC",
    [s.id]
  );

  const [petakRows] = await pool.query(
    `SELECT p.*, t.nama_tim AS pemilik_nama_tim, t.warna AS pemilik_warna, t.ikon AS pemilik_ikon,
            b.poin AS poin_soal, b.mata_pelajaran, b.bab
     FROM petak_arena p
     LEFT JOIN tim_sesi t ON p.pemilik_tim_id = t.id
     LEFT JOIN bank_soal b ON p.soal_id = b.id
     WHERE p.sesi_id = ?
     ORDER BY p.indeks_petak ASC`,
    [s.id]
  );

  let soalAktif = null;
  let sisaDetik = 0;

  if (s.soal_aktif_id) {
    const [soalRows] = await pool.query(
      "SELECT * FROM bank_soal WHERE id = ? LIMIT 1",
      [s.soal_aktif_id]
    );
    if (soalRows.length > 0) {
      soalAktif = mapSoal(soalRows[0], false);
      const petakObj = petakRows.find((p) => p.indeks_petak === s.petak_aktif);
      soalAktif.petakIndeks = s.petak_aktif;
      soalAktif.namaPetak = petakObj?.nama_petak || null;
      soalAktif.penggandaPoin = petakObj?.pengganda_poin || 1;
      soalAktif.poin = petakObj?.poin_petak || soalAktif.poin;
      const berjalan = Math.max(0, Number(s.detik_berjalan) || 0);
      sisaDetik = Math.max(0, soalAktif.durasiDetik - berjalan);
    }
  }

  const [pesertaRows] = await pool.query(
    `SELECT ps.*, t.nama_tim, t.warna AS warna_tim, t.ikon AS ikon_tim
     FROM peserta_game ps
     JOIN tim_sesi t ON ps.tim_id = t.id
     WHERE ps.sesi_id = ?
     ORDER BY ps.skor_individu DESC, ps.id ASC`,
    [s.id]
  );

  const [jawabanTerbaruRows] = await pool.query(
    `SELECT j.id, j.petak_indeks, j.pilihan_siswa, j.benar, j.poin_didapat, j.mode_latihan, j.dijawab_pada,
            t.nama_tim, t.ikon AS ikon_tim, t.warna AS warna_tim,
            ps.nama_siswa, b.pertanyaan
     FROM jawaban_sesi j
     JOIN tim_sesi t ON j.tim_id = t.id
     LEFT JOIN peserta_game ps ON j.peserta_id = ps.id
     JOIN bank_soal b ON j.soal_id = b.id
     WHERE j.sesi_id = ?
     ORDER BY j.id DESC
     LIMIT 8`,
    [s.id]
  );

  const timList = timRows.map(mapTim);
  const klasemen = [...timList].sort(
    (a, b) => b.skor - a.skor || b.jumlahPetak - a.jumlahPetak || a.urutan - b.urutan
  );

  return {
    id: s.id,
    kodePin: s.kode_pin,
    judulSesi: s.judul_sesi,
    mataPelajaran: s.mata_pelajaran || "Semua Mapel",
    status: s.status,
    giliranTimId: s.giliran_tim_id,
    petakAktif: s.petak_aktif,
    sisaDetik,
    soalAktif,
    tim: timList,
    klasemen,
    petak: petakRows.map(mapPetak),
    peserta: pesertaRows.map(mapPeserta),
    aktivitasTerbaru: jawabanTerbaruRows.map((j) => ({
      id: j.id,
      petakIndeks: j.petak_indeks,
      pilihanSiswa: j.pilihan_siswa,
      benar: Boolean(j.benar),
      poinDidapat: j.poin_didapat,
      modeLatihan: Boolean(j.mode_latihan),
      namaTim: j.nama_tim,
      ikonTim: j.ikon_tim,
      warnaTim: j.warna_tim,
      namaSiswa: j.nama_siswa || "Pemain Smartboard",
      pertanyaan: j.pertanyaan,
      dijawabPada: j.dijawab_pada,
    })),
  };
}

export async function bukaPetak(sesiId, petakIndeks) {
  const indeks = Number(petakIndeks);
  if (Number.isNaN(indeks) || indeks < 0 || indeks > 24) {
    throw buatGalat(400, "Indeks petak tidak valid (harus 0 - 24).");
  }

  const [petakRows] = await pool.query(
    `SELECT * FROM petak_arena WHERE sesi_id = ? AND indeks_petak = ? LIMIT 1`,
    [Number(sesiId), indeks]
  );
  if (petakRows.length === 0) {
    throw buatGalat(404, "Petak arena tidak ditemukan.");
  }

  const petak = petakRows[0];
  if (petak.tipe_petak === "markas") {
    throw buatGalat(400, "Petak markas tim sudah menjadi wilayah awal tim.");
  }
  if (petak.sudah_dijawab) {
    throw buatGalat(400, "Petak ini sudah dikuasai. Pilih petak lain yang masih terbuka.");
  }

  let soalId = petak.soal_id;
  if (!soalId) {
    const [acak] = await pool.query("SELECT id FROM bank_soal ORDER BY RANDOM() LIMIT 1");
    if (acak.length === 0) {
      throw buatGalat(400, "Belum ada soal di bank soal.");
    }
    soalId = acak[0].id;
    await pool.query("UPDATE petak_arena SET soal_id = ? WHERE id = ?", [soalId, petak.id]);
  }

  await pool.query(
    `UPDATE sesi_game
     SET soal_aktif_id = ?, petak_aktif = ?, soal_dibuka_pada = NOW()
     WHERE id = ?`,
    [soalId, indeks, Number(sesiId)]
  );

  return detailSesi(sesiId);
}

export async function gantiGiliran(sesiId, timIdOpsional = null) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [sesiRows] = await conn.query("SELECT * FROM sesi_game WHERE id = ? LIMIT 1", [
      Number(sesiId),
    ]);
    if (sesiRows.length === 0) {
      throw buatGalat(404, "Sesi tidak ditemukan.");
    }
    const s = sesiRows[0];
    const nextTimId = timIdOpsional
      ? Number(timIdOpsional)
      : await cariTimBerikutnya(conn, s.id, s.giliran_tim_id);

    await conn.query(
      `UPDATE sesi_game
       SET giliran_tim_id = ?, soal_aktif_id = NULL, petak_aktif = NULL, soal_dibuka_pada = NULL
       WHERE id = ?`,
      [nextTimId, s.id]
    );
    await conn.commit();
    return detailSesi(s.id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function tutupSoalAktif(sesiId) {
  const [sesiRows] = await pool.query("SELECT soal_aktif_id FROM sesi_game WHERE id = ?", [
    Number(sesiId),
  ]);
  if (sesiRows.length === 0) {
    throw buatGalat(404, "Sesi tidak ditemukan.");
  }

  let kunciJawaban = null;
  if (sesiRows[0].soal_aktif_id) {
    const [soalRows] = await pool.query(
      "SELECT kunci_jawaban FROM bank_soal WHERE id = ? LIMIT 1",
      [sesiRows[0].soal_aktif_id]
    );
    kunciJawaban = soalRows[0]?.kunci_jawaban || null;
  }

  await pool.query(
    `UPDATE sesi_game
     SET soal_aktif_id = NULL, petak_aktif = NULL, soal_dibuka_pada = NULL
     WHERE id = ?`,
    [Number(sesiId)]
  );

  const sesi = await detailSesi(sesiId);
  return { sesi, kunciJawaban };
}

export async function resetArena(sesiId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [sesiRows] = await conn.query(
      "SELECT * FROM sesi_game WHERE id = ? FOR UPDATE",
      [Number(sesiId)]
    );
    if (sesiRows.length === 0) {
      throw buatGalat(404, "Sesi game tidak ditemukan.");
    }
    const sesi = sesiRows[0];
    const mapel = sesi.mata_pelajaran || "Semua Mapel";

    let soalRows;
    if (mapel && mapel !== "Semua Mapel" && mapel !== "Semua") {
      [soalRows] = await conn.query(
        "SELECT id FROM bank_soal WHERE mata_pelajaran = ? ORDER BY id ASC",
        [mapel]
      );
    } else {
      [soalRows] = await conn.query("SELECT id FROM bank_soal ORDER BY id ASC");
    }

    if (soalRows.length === 0) {
      [soalRows] = await conn.query("SELECT id FROM bank_soal ORDER BY id ASC");
    }
    if (soalRows.length === 0) {
      throw buatGalat(400, "Bank soal kosong, tidak dapat menyegarkan petak sawah.");
    }

    const soalAcak = acakArray(soalRows);

    const [timRows] = await conn.query(
      "SELECT id, urutan FROM tim_sesi WHERE sesi_id = ? ORDER BY urutan ASC, id ASC",
      [sesi.id]
    );
    const sudutMarkas = [0, 4, 20, 24];
    for (let i = 0; i < timRows.length; i += 1) {
      await conn.query(
        `UPDATE tim_sesi
         SET skor = 100, jumlah_petak = 1, posisi_petak = ?
         WHERE id = ?`,
        [sudutMarkas[i] ?? 0, timRows[i].id]
      );
    }

    const [petakRows] = await conn.query(
      "SELECT id, tipe_petak FROM petak_arena WHERE sesi_id = ? ORDER BY indeks_petak ASC",
      [sesi.id]
    );
    let idxSoal = 0;
    for (const p of petakRows) {
      if (p.tipe_petak === "markas") continue;
      const soalId = soalAcak[idxSoal % soalAcak.length].id;
      idxSoal += 1;
      await conn.query(
        `UPDATE petak_arena
         SET pemilik_tim_id = NULL,
             sudah_dijawab = 0,
             soal_id = ?,
             poin_petak = ?
         WHERE id = ?`,
        [soalId, acakPoinPetak(), p.id]
      );
    }

    await conn.query(
      `UPDATE sesi_game
       SET giliran_tim_id = ?,
           soal_aktif_id = NULL,
           petak_aktif = NULL,
           soal_dibuka_pada = NULL
       WHERE id = ?`,
      [timRows[0]?.id || null, sesi.id]
    );

    await conn.commit();
    return detailSesi(sesi.id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function gabungSesi({ kodePin, namaSiswa, timId }) {
  const pin = normalisasiPin(kodePin);
  const nama = String(namaSiswa || "").trim();

  if (!pin) {
    throw buatGalat(400, "Kode PIN game wajib diisi.");
  }
  if (!nama) {
    throw buatGalat(400, "Nama siswa wajib diisi.");
  }

  const [sesiRows] = await pool.query(
    "SELECT id, kode_pin, judul_sesi, status FROM sesi_game WHERE kode_pin = ? LIMIT 1",
    [pin]
  );
  if (sesiRows.length === 0) {
    throw buatGalat(404, "Kode PIN game tidak ditemukan. Periksa kembali PIN dari guru.");
  }
  const sesi = sesiRows[0];

  const [timRows] = await pool.query(
    "SELECT * FROM tim_sesi WHERE sesi_id = ? ORDER BY urutan ASC",
    [sesi.id]
  );
  if (timRows.length === 0) {
    throw buatGalat(400, "Belum ada tim pada sesi ini.");
  }

  const timTerpilih = timId
    ? timRows.find((t) => t.id === Number(timId))
    : timRows[0];

  if (!timTerpilih) {
    throw buatGalat(400, "Tim yang dipilih tidak valid untuk sesi ini.");
  }

  const [existingPeserta] = await pool.query(
    `SELECT id FROM peserta_game
     WHERE sesi_id = ? AND tim_id = ? AND LOWER(nama_siswa) = LOWER(?)
     LIMIT 1`,
    [sesi.id, timTerpilih.id, nama]
  );

  let pesertaId;
  if (existingPeserta.length > 0) {
    pesertaId = existingPeserta[0].id;
  } else {
    const [insertRes] = await pool.query(
      "INSERT INTO peserta_game (sesi_id, tim_id, nama_siswa) VALUES (?, ?, ?)",
      [sesi.id, timTerpilih.id, nama]
    );
    pesertaId = insertRes.insertId;
  }

  const [pesertaRows] = await pool.query(
    `SELECT ps.*, t.nama_tim, t.warna AS warna_tim, t.ikon AS ikon_tim
     FROM peserta_game ps
     JOIN tim_sesi t ON ps.tim_id = t.id
     WHERE ps.id = ? LIMIT 1`,
    [pesertaId]
  );

  return {
    peserta: mapPeserta(pesertaRows[0]),
    sesi: await detailSesi(sesi.id),
  };
}

export async function kirimJawaban({
  sesiId,
  pesertaId = null,
  timId,
  soalId,
  petakIndeks = null,
  pilihanSiswa,
  modeLatihan = false,
}) {
  const pilihan = String(pilihanSiswa || "").trim().toUpperCase();
  if (!["A", "B", "C", "D"].includes(pilihan)) {
    throw buatGalat(400, "Pilihan jawaban harus A, B, C, atau D.");
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [sesiRows] = await conn.query(
      "SELECT * FROM sesi_game WHERE id = ? FOR UPDATE",
      [Number(sesiId)]
    );
    if (sesiRows.length === 0) {
      throw buatGalat(404, "Sesi game tidak ditemukan.");
    }
    const sesi = sesiRows[0];

    const [soalRows] = await conn.query("SELECT * FROM bank_soal WHERE id = ? LIMIT 1", [
      Number(soalId),
    ]);
    if (soalRows.length === 0) {
      throw buatGalat(404, "Soal tidak ditemukan.");
    }
    const soal = soalRows[0];

    const [timRows] = await conn.query(
      "SELECT * FROM tim_sesi WHERE id = ? AND sesi_id = ? LIMIT 1",
      [Number(timId), sesi.id]
    );
    if (timRows.length === 0) {
      throw buatGalat(400, "Tim tidak ditemukan pada sesi ini.");
    }
    const tim = timRows[0];

    const benar = soal.kunci_jawaban === pilihan;
    let pengganda = 1;
    let poinDasar = soal.poin;
    let indeksPetakDipakai = petakIndeks !== null && petakIndeks !== undefined ? Number(petakIndeks) : null;

    if (!modeLatihan) {
      if (sesi.soal_aktif_id !== soal.id || sesi.petak_aktif === null) {
        throw buatGalat(409, "Soal arena ini sudah selesai atau ditutup oleh Smartboard.");
      }
      indeksPetakDipakai = sesi.petak_aktif;

      const [petakRows] = await conn.query(
        "SELECT * FROM petak_arena WHERE sesi_id = ? AND indeks_petak = ? FOR UPDATE",
        [sesi.id, indeksPetakDipakai]
      );
      if (petakRows.length === 0 || petakRows[0].sudah_dijawab) {
        throw buatGalat(409, "Petak ini sudah lebih dulu dikuasai tim lain!");
      }
      pengganda = petakRows[0].pengganda_poin || 1;
      poinDasar = petakRows[0].poin_petak || soal.poin;
    }

    const poinDidapat = benar ? poinDasar * pengganda : 0;

    await conn.query(
      `INSERT INTO jawaban_sesi
        (sesi_id, peserta_id, tim_id, soal_id, petak_indeks, pilihan_siswa, benar, poin_didapat, mode_latihan)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        sesi.id,
        pesertaId ? Number(pesertaId) : null,
        tim.id,
        soal.id,
        indeksPetakDipakai,
        pilihan,
        benar ? 1 : 0,
        poinDidapat,
        modeLatihan ? 1 : 0,
      ]
    );

    if (pesertaId) {
      await conn.query(
        `UPDATE peserta_game
         SET skor_individu = skor_individu + ?,
             jawaban_benar = jawaban_benar + ?,
             total_jawaban = total_jawaban + 1
         WHERE id = ?`,
        [poinDidapat, benar ? 1 : 0, Number(pesertaId)]
      );
    }

    if (!modeLatihan) {
      const nextTimId = await cariTimBerikutnya(conn, sesi.id, sesi.giliran_tim_id || tim.id);

      if (benar) {
        await conn.query(
          `UPDATE petak_arena
           SET pemilik_tim_id = ?, sudah_dijawab = 1
           WHERE sesi_id = ? AND indeks_petak = ?`,
          [tim.id, sesi.id, indeksPetakDipakai]
        );

        await conn.query(
          `UPDATE tim_sesi
           SET skor = skor + ?,
               jumlah_petak = (
                 SELECT COUNT(*) FROM petak_arena WHERE sesi_id = ? AND pemilik_tim_id = ?
               ),
               posisi_petak = ?
           WHERE id = ?`,
          [poinDidapat, sesi.id, tim.id, indeksPetakDipakai, tim.id]
        );
      }

      await conn.query(
        `UPDATE sesi_game
         SET giliran_tim_id = ?, soal_aktif_id = NULL, petak_aktif = NULL, soal_dibuka_pada = NULL
         WHERE id = ?`,
        [nextTimId, sesi.id]
      );
    }

    await conn.commit();

    const sesiTerbaru = await detailSesi(sesi.id);
    let pesertaTerbaru = null;
    if (pesertaId) {
      const [pRows] = await pool.query(
        `SELECT ps.*, t.nama_tim, t.warna AS warna_tim, t.ikon AS ikon_tim
         FROM peserta_game ps
         JOIN tim_sesi t ON ps.tim_id = t.id
         WHERE ps.id = ? LIMIT 1`,
        [Number(pesertaId)]
      );
      if (pRows.length > 0) pesertaTerbaru = mapPeserta(pRows[0]);
    }

    return {
      benar,
      kunciJawaban: soal.kunci_jawaban,
      poinDidapat,
      penggandaPoin: pengganda,
      modeLatihan: Boolean(modeLatihan),
      pesan: benar
        ? modeLatihan
          ? `Tepat sekali! Kamu mendapat +${poinDidapat} poin latihan.`
          : `Mantap! ${tim.nama_tim} menguasai petak dan meraih +${poinDidapat} poin.`
        : modeLatihan
          ? `Belum tepat. Kunci jawaban yang benar adalah ${soal.kunci_jawaban}.`
          : `Jawaban belum tepat (Kunci: ${soal.kunci_jawaban}). Giliran berpindah ke tim berikutnya.`,
      peserta: pesertaTerbaru,
      sesi: sesiTerbaru,
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

export async function riwayatPeserta(pesertaId) {
  const [pesertaRows] = await pool.query(
    `SELECT ps.*, t.nama_tim, t.warna AS warna_tim, t.ikon AS ikon_tim, t.skor AS skor_tim
     FROM peserta_game ps
     JOIN tim_sesi t ON ps.tim_id = t.id
     WHERE ps.id = ? LIMIT 1`,
    [Number(pesertaId)]
  );

  if (pesertaRows.length === 0) {
    throw buatGalat(404, "Data peserta tidak ditemukan.");
  }

  const peserta = mapPeserta(pesertaRows[0]);
  const [timKlasemen] = await pool.query(
    `SELECT id, nama_tim, skor, jumlah_petak
     FROM tim_sesi
     WHERE sesi_id = ?
     ORDER BY skor DESC, jumlah_petak DESC, urutan ASC`,
    [peserta.sesiId]
  );

  const peringkatTim = timKlasemen.findIndex((t) => t.id === peserta.timId) + 1;

  const [riwayatRows] = await pool.query(
    `SELECT j.id, j.pilihan_siswa, j.benar, j.poin_didapat, j.mode_latihan, j.dijawab_pada,
            b.mata_pelajaran, b.bab, b.pertanyaan, b.kunci_jawaban
     FROM jawaban_sesi j
     JOIN bank_soal b ON j.soal_id = b.id
     WHERE j.peserta_id = ?
     ORDER BY j.id DESC
     LIMIT 20`,
    [Number(pesertaId)]
  );

  return {
    peserta,
    peringkatTim: peringkatTim > 0 ? peringkatTim : null,
    totalTim: timKlasemen.length,
    skorTim: Number(pesertaRows[0].skor_tim) || 0,
    riwayat: riwayatRows.map((r) => ({
      id: r.id,
      pilihanSiswa: r.pilihan_siswa,
      kunciJawaban: r.kunci_jawaban,
      benar: Boolean(r.benar),
      poinDidapat: r.poin_didapat,
      modeLatihan: Boolean(r.mode_latihan),
      mataPelajaran: r.mata_pelajaran,
      bab: r.bab,
      pertanyaan: r.pertanyaan,
      dijawabPada: r.dijawab_pada,
    })),
  };
}
