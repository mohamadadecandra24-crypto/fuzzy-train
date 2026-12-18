import { Pool as PgPool } from "pg";
import mysql from "mysql2/promise";

const tablesWithId = new Set([
  "bank_soal",
  "guru",
  "jawaban",
  "jawaban_latihan",
  "jawaban_sesi",
  "kelas",
  "kode_login_siswa",
  "latihan",
  "opsi",
  "peserta_sesi",
  "peserta_game",
  "petak_arena",
  "petak_sawah",
  "sesi",
  "sesi_game",
  "soal",
  "smartboard",
  "siswa",
  "tim_sesi",
  "kuis",
]);

export function preparePostgresQuery(sql) {
  let converted = "";
  let parameterIndex = 0;
  let state = "normal";

  for (let index = 0; index < sql.length; index += 1) {
    const character = sql[index];
    const next = sql[index + 1];

    if (state === "single") {
      converted += character;
      if (character === "'" && next === "'") {
        converted += next;
        index += 1;
      } else if (character === "'") {
        state = "normal";
      }
      continue;
    }

    if (state === "double") {
      converted += character;
      if (character === '"' && next === '"') {
        converted += next;
        index += 1;
      } else if (character === '"') {
        state = "normal";
      }
      continue;
    }

    if (state === "line-comment") {
      converted += character;
      if (character === "\n") state = "normal";
      continue;
    }

    if (state === "block-comment") {
      converted += character;
      if (character === "*" && next === "/") {
        converted += next;
        index += 1;
        state = "normal";
      }
      continue;
    }

    if (character === "'") {
      state = "single";
      converted += character;
    } else if (character === '"') {
      state = "double";
      converted += character;
    } else if (character === "-" && next === "-") {
      state = "line-comment";
      converted += `${character}${next}`;
      index += 1;
    } else if (character === "/" && next === "*") {
      state = "block-comment";
      converted += `${character}${next}`;
      index += 1;
    } else if (character === "?") {
      parameterIndex += 1;
      converted += `$${parameterIndex}`;
    } else {
      converted += character;
    }
  }

  const insert = converted.match(/^\s*INSERT\s+INTO\s+(?:"?public"?\.)?"?([a-z_]\w*)"?/i);
  if (insert && tablesWithId.has(insert[1].toLowerCase()) && !/\bRETURNING\b/i.test(converted)) {
    converted = converted.trimEnd().replace(/;$/, "") + " RETURNING id";
  }

  return converted;
}

function adaptResult(result) {
  if (result.command === "SELECT") {
    return [result.rows, result.fields];
  }

  return [{
    insertId: result.rows[0]?.id,
    affectedRows: result.rowCount,
  }, result.fields];
}

async function runQuery(client, sql, parameters = []) {
  try {
    const result = await client.query(preparePostgresQuery(sql), parameters);
    return adaptResult(result);
  } catch (error) {
    if (error.code === "23505") {
      error.postgresCode = error.code;
      error.code = "ER_DUP_ENTRY";
    }
    throw error;
  }
}

function getPool() {
  if (!getPool.instance) {
    const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
    if (connectionString) {
      getPool.instance = {
        type: "postgres",
        client: new PgPool({
          connectionString,
          max: 5,
          idleTimeoutMillis: 10_000,
          connectionTimeoutMillis: 5_000,
        }),
      };
    } else {
      if (!process.env.DB_HOST) {
        const error = new Error("Konfigurasi database wajib diatur: DATABASE_URL atau DB_HOST.");
        error.statusCode = 500;
        throw error;
      }
      getPool.instance = {
        type: "mysql",
        client: mysql.createPool({
          host: process.env.DB_HOST,
          port: Number(process.env.DB_PORT || 3306),
          user: process.env.DB_USER,
          password: process.env.DB_PASSWORD,
          database: process.env.DB_NAME,
          waitForConnections: true,
          connectionLimit: 5,
          queueLimit: 0,
        }),
      };
    }
  }
  return getPool.instance;
}

function prepareMysqlQuery(sql) {
  return sql
    .replace(/NOW\(\)\s*\+\s*INTERVAL\s+'60 seconds'/gi, "NOW() + INTERVAL 60 SECOND")
    .replace(/NOW\(\)\s*-\s*INTERVAL\s+'7 days'/gi, "NOW() - INTERVAL 7 DAY")
    .replace(/NOW\(\)\s*-\s*INTERVAL\s+'30 days'/gi, "NOW() - INTERVAL 30 DAY")
    .replace(/FLOOR\(EXTRACT\(EPOCH FROM \(NOW\(\) - s\.soal_dibuka_pada\)\)\)::int/gi,
      "TIMESTAMPDIFF(SECOND, s.soal_dibuka_pada, NOW())");
}

const pool = {
  databaseType: process.env.DATABASE_URL || process.env.NEON_DATABASE_URL ? "postgres" : "mysql",

  query(sql, parameters) {
    const database = getPool();
    if (database.type === "postgres") {
      return runQuery(database.client, sql, parameters);
    }
    return database.client.query(prepareMysqlQuery(sql), parameters).then(([rows, fields]) => {
      if (Array.isArray(rows)) return [rows, fields];
      return [{
        insertId: rows.insertId,
        affectedRows: rows.affectedRows,
      }, fields];
    });
  },

  async getConnection() {
    const database = getPool();
    if (database.type === "postgres") {
      const client = await database.client.connect();
      return {
        query(sql, parameters) {
          return runQuery(client, sql, parameters);
        },
        beginTransaction() {
          return client.query("BEGIN");
        },
        commit() {
          return client.query("COMMIT");
        },
        rollback() {
          return client.query("ROLLBACK");
        },
        release() {
          client.release();
        },
      };
    }

    const client = await database.client.getConnection();
    return {
      query(sql, parameters) {
        return client.query(prepareMysqlQuery(sql), parameters).then(([rows, fields]) => {
          if (Array.isArray(rows)) return [rows, fields];
          return [{
            insertId: rows.insertId,
            affectedRows: rows.affectedRows,
          }, fields];
        });
      },
      beginTransaction() {
        return client.beginTransaction();
      },
      commit() {
        return client.commit();
      },
      rollback() {
        return client.rollback();
      },
      release() {
        client.release();
      },
    };
  },
};

export default pool;
