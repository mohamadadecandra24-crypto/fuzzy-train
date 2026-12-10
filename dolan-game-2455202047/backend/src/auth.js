import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    const error = new Error("JWT_SECRET wajib diisi dengan minimal 32 karakter.");
    error.statusCode = 500;
    throw error;
  }
  return secret;
}

export async function hashPassword(password) {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export async function verifyPassword(password, storedHash) {
  const [algorithm, saltHex, hashHex] = String(storedHash || "").split("$");
  if (algorithm !== "scrypt" || !saltHex || !hashHex) return false;
  const expected = Buffer.from(hashHex, "hex");
  const actual = await scrypt(password, Buffer.from(saltHex, "hex"), expected.length);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function sign(input, secret) {
  return createHmac("sha256", secret).update(input).digest("base64url");
}

export function buatTokenGuru(guru) {
  const secret = getSecret();
  const sekarang = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    sub: String(guru.id),
    email: guru.email,
    role: "guru",
    iat: sekarang,
    exp: sekarang + 60 * 60 * 8,
  })).toString("base64url");
  const isi = `${header}.${payload}`;
  return `${isi}.${sign(isi, secret)}`;
}

export function buatTokenSiswa(siswa) {
  const secret = getSecret();
  const sekarang = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const payload = Buffer.from(JSON.stringify({
    sub: String(siswa.id),
    kelasId: String(siswa.kelas_id),
    role: "siswa",
    iat: sekarang,
    exp: sekarang + 60 * 60 * 24 * 30,
  })).toString("base64url");
  const isi = `${header}.${payload}`;
  return `${isi}.${sign(isi, secret)}`;
}

export function verifikasiToken(token) {
  const secret = getSecret();
  const bagian = String(token || "").split(".");
  if (bagian.length !== 3) return null;

  const [headerEncoded, payloadEncoded, signature] = bagian;
  const isi = `${headerEncoded}.${payloadEncoded}`;
  const signatureExpected = Buffer.from(sign(isi, secret));
  const signatureGiven = Buffer.from(signature);
  if (
    signatureExpected.length !== signatureGiven.length ||
    !timingSafeEqual(signatureExpected, signatureGiven)
  ) {
    return null;
  }

  try {
    const header = JSON.parse(Buffer.from(headerEncoded, "base64url").toString("utf8"));
    const payload = JSON.parse(Buffer.from(payloadEncoded, "base64url").toString("utf8"));
    if (header.alg !== "HS256" || !payload.sub || payload.exp <= Date.now() / 1000) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function authGuru(req, res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  const payload = verifikasiToken(token);
  if (!payload || payload.role !== "guru") {
    return res.status(401).json({ data: null, pesan: "Token tidak valid atau sudah kedaluwarsa." });
  }
  req.guruId = Number(payload.sub);
  return next();
}

export function authSiswa(req, res, next) {
  const authorization = req.get("authorization") || "";
  const token = authorization.startsWith("Bearer ")
    ? authorization.slice("Bearer ".length)
    : "";
  const payload = verifikasiToken(token);
  if (!payload || payload.role !== "siswa") {
    return res.status(401).json({ data: null, pesan: "Token siswa tidak valid atau sudah kedaluwarsa." });
  }
  req.siswaId = Number(payload.sub);
  req.kelasId = Number(payload.kelasId);
  return next();
}
