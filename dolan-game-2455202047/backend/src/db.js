import mysql from "mysql2/promise";

const connectionUrl = process.env.MYSQL_PUBLIC_URL || process.env.DATABASE_URL;
const connectionHost = connectionUrl
  ? new URL(connectionUrl).hostname
  : process.env.DB_HOST;
const requiresTls = Boolean(
  connectionHost && connectionHost.toLowerCase().endsWith(".tidbcloud.com")
);
const ssl = process.env.DB_SSL === "true" || requiresTls
  ? {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
      ...(process.env.DB_SSL_CA
        ? { ca: process.env.DB_SSL_CA.replace(/\\n/g, "\n") }
        : {}),
    }
  : undefined;
const poolOptions = {
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  ...(ssl ? { ssl } : {}),
};

const pool = connectionUrl
  ? mysql.createPool({ uri: connectionUrl, ...poolOptions })
  : mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD ?? process.env.DB_PASS,
      database: process.env.DB_NAME,
      ...poolOptions,
    });

export default pool;
