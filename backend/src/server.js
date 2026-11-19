import express from "express";
import cors from "cors";


import materiRouter from "./materi.routes.js"; // sesuaikan path jika server.js di luar src/

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/api/sehat", (req, res) => {
  res.json({ status: "ok", waktu: new Date().toISOString() });
});

// Pasang router materi di /api/materi
app.use("/api/materi", materiRouter);

// Penanganan error dasar
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ pesan: "Terjadi kesalahan pada server" });
});

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});