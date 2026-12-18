import assert from "node:assert/strict";
import test from "node:test";
import { preparePostgresQuery } from "../src/db.js";

test("converts MySQL placeholders without changing quoted question marks", () => {
  const query = `SELECT ? AS value, '?' AS literal, "?" AS identifier -- ?
    , ? AS second_value`;

  assert.equal(
    preparePostgresQuery(query),
    `SELECT $1 AS value, '?' AS literal, "?" AS identifier -- ?
    , $2 AS second_value`
  );
});

test("adds RETURNING id for inserts into identity tables", () => {
  assert.equal(
    preparePostgresQuery("INSERT INTO guru (nama) VALUES (?)"),
    "INSERT INTO guru (nama) VALUES ($1) RETURNING id"
  );
  assert.equal(
    preparePostgresQuery("INSERT INTO peserta_game (nama_siswa) VALUES (?)"),
    "INSERT INTO peserta_game (nama_siswa) VALUES ($1) RETURNING id"
  );
  assert.equal(
    preparePostgresQuery("INSERT INTO soal (kuis_id, teks, tipe) VALUES (?, ?, ?)"),
    "INSERT INTO soal (kuis_id, teks, tipe) VALUES ($1, $2, $3) RETURNING id"
  );
});

test("does not add RETURNING id to tables with composite or non-id keys", () => {
  assert.equal(
    preparePostgresQuery("INSERT INTO kuis_soal (kuis_id, soal_id) VALUES (?, ?)"),
    "INSERT INTO kuis_soal (kuis_id, soal_id) VALUES ($1, $2)"
  );
});
