import { Router } from "express";
import {
  bukaPetak,
  buatSesiArena,
  detailSesi,
  gabungSesi,
  gantiGiliran,
  hapusSoal,
  kirimJawaban,
  resetArena,
  riwayatPeserta,
  semuaSesi,
  semuaSoal,
  tambahSoal,
  tutupSoalAktif,
} from "./game.repository.js";

const router = Router();

// Bank Soal (Dashboard Guru & Latihan Mandiri)
router.get("/soal", async (req, res, next) => {
  try {
    const daftar = await semuaSoal({
      mataPelajaran: req.query.mataPelajaran,
      bab: req.query.bab,
    });
    res.json(daftar);
  } catch (err) {
    next(err);
  }
});

router.post("/soal", async (req, res, next) => {
  try {
    const soalBaru = await tambahSoal(req.body);
    res.status(201).json(soalBaru);
  } catch (err) {
    next(err);
  }
});

router.delete("/soal/:id", async (req, res, next) => {
  try {
    const hasil = await hapusSoal(req.params.id);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
});

// Manajemen Sesi Arena (Dashboard Guru & Smartboard)
router.get("/sesi", async (req, res, next) => {
  try {
    const daftar = await semuaSesi();
    res.json(daftar);
  } catch (err) {
    next(err);
  }
});

router.post("/sesi", async (req, res, next) => {
  try {
    const sesiBaru = await buatSesiArena(req.body || {});
    res.status(201).json(sesiBaru);
  } catch (err) {
    next(err);
  }
});

router.get("/sesi/:pinOrId", async (req, res, next) => {
  try {
    const sesi = await detailSesi(req.params.pinOrId);
    res.json(sesi);
  } catch (err) {
    next(err);
  }
});

router.post("/sesi/:id/buka-petak", async (req, res, next) => {
  try {
    const sesi = await bukaPetak(req.params.id, req.body?.petakIndeks);
    res.json(sesi);
  } catch (err) {
    next(err);
  }
});

router.post("/sesi/:id/ganti-giliran", async (req, res, next) => {
  try {
    const sesi = await gantiGiliran(req.params.id, req.body?.timId);
    res.json(sesi);
  } catch (err) {
    next(err);
  }
});

router.post("/sesi/:id/tutup-soal", async (req, res, next) => {
  try {
    const hasil = await tutupSoalAktif(req.params.id);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
});

router.post("/sesi/:id/reset-arena", async (req, res, next) => {
  try {
    const sesi = await resetArena(req.params.id);
    res.json(sesi);
  } catch (err) {
    next(err);
  }
});

// Aplikasi Siswa (Gabung, Jawab Cepat, Riwayat)
router.post("/gabung", async (req, res, next) => {
  try {
    const hasil = await gabungSesi(req.body || {});
    res.status(201).json(hasil);
  } catch (err) {
    next(err);
  }
});

router.post("/jawab", async (req, res, next) => {
  try {
    const hasil = await kirimJawaban(req.body || {});
    res.json(hasil);
  } catch (err) {
    next(err);
  }
});

router.get("/peserta/:id/riwayat", async (req, res, next) => {
  try {
    const hasil = await riwayatPeserta(req.params.id);
    res.json(hasil);
  } catch (err) {
    next(err);
  }
});

export default router;
