import pool from "./db.js";

async function cekKoneksi() {
  try {
    const [rows] = await pool.query(
      "SELECT VERSION() AS versi, DATABASE() AS db"
    );
    console.log("Koneksi database berhasil:", rows[0]);
  } catch (err) {
    console.error("Gagal terhubung ke database:", err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

cekKoneksi();