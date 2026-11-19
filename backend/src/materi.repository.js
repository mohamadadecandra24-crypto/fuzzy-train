import pool from "./db.js";

function mapRow(row) {
  return {
    id: row.id,
    judul: row.judul,
    mataKuliah: row.mata_kuliah,
    pertemuan: row.pertemuan,
    tautan: row.tautan || null,
    dibuatPada: row.dibuat_pada,
    diperbaruiPada: row.diperbarui_pada,
  };
}

export async function semua() {
  const [rows] = await pool.query(
    "SELECT id, judul, mata_kuliah, pertemuan, tautan, dibuat_pada, diperbarui_pada FROM materi ORDER BY id ASC"
  );
  return rows.map(mapRow);
}