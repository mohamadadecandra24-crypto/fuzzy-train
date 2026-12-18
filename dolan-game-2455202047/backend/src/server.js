import express from "express";
import cors from "cors";
import apiRouter from "./api.routes.js";
import pool from "./db.js";
import gameRouter from "./game.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

const corsOrigins = String(process.env.CORS_ORIGIN || "*")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: corsOrigins.includes("*") ? "*" : corsOrigins,
}));
app.use(express.json());

app.get("/api/sehat", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      status: "ok",
      database: "ok",
      aplikasi: "DOLAN",
      waktu: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Pemeriksaan koneksi database gagal:", error);
    res.status(503).json({
      status: "error",
      database: "unavailable",
      aplikasi: "DOLAN",
    });
  }
});

// Pasang router game di /api/game
app.use("/api/game", gameRouter);
app.use("/api", apiRouter);

// Penanganan error terpusat
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    data: null,
    pesan: err.message || "Terjadi kesalahan pada server DOLAN.",
  });
});

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server DOLAN berjalan di http://localhost:${PORT}`);
  });
}

export default app;
