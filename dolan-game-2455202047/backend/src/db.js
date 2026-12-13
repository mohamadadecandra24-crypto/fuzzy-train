import { Pool } from "pg";

const tablesWithId = new Set([
  "bank_soal",
  "guru",
  "jawaban_latihan",
  "jawaban_sesi",
  "kelas",
  "kode_login_siswa",
  "latihan",
  "peserta_sesi",
  "petak_arena",
  "sesi_game",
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
  const connectionString = process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;
  if (!connectionString) {
    const error = new Error("DATABASE_URL Neon wajib diatur di Environment Variables backend.");
    error.statusCode = 500;
    throw error;
  }

  if (!getPool.instance) {
    getPool.instance = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  return getPool.instance;
}

const pool = {
  query(sql, parameters) {
    return runQuery(getPool(), sql, parameters);
  },

  async getConnection() {
    const client = await getPool().connect();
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
  },
};

export default pool;
