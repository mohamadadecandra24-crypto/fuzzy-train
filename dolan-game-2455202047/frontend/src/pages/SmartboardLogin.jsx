import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { masukGuru, setupGuru } from "../api/game";

const TOKEN_KEY = "dolan_smartboard_token_v1";
const GURU_KEY = "dolan_smartboard_guru_v1";

export { GURU_KEY, TOKEN_KEY };

export default function SmartboardLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    nama: "",
    email: "",
    password: "",
    mataPelajaran: "Matematika",
    sekolah: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (sessionStorage.getItem(TOKEN_KEY)) {
    return <Navigate to="/smartboard/home" replace />;
  }

  const submit = async (event) => {
    event.preventDefault();
    if ((form.password || "").length < 6) {
      setError("Kata sandi harus minimal 6 karakter.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const response = mode === "setup" ? await setupGuru(form) : await masukGuru(form);
      const data = response?.data;
      if (!data?.token || !data?.guru) {
        throw new Error("Respons login tidak lengkap. Silakan coba lagi.");
      }
      sessionStorage.setItem(TOKEN_KEY, data.token);
      sessionStorage.setItem(GURU_KEY, JSON.stringify(data.guru));
      navigate("/smartboard/home", { replace: true });
    } catch (requestError) {
      const msg = requestError?.message || "";
      const isNetworkErr =
        msg.includes("Gagal terhubung") ||
        msg.includes("Failed to fetch") ||
        msg.includes("NetworkError");
      if (!isNetworkErr) {
        setError(msg || "Tidak dapat masuk ke Smartboard.");
        setLoading(false);
        return;
      }

      // Fallback lokal saat backend tidak berjalan (mis. di Vercel)
      try {
        const saved = localStorage.getItem("dolan_teacher_accounts_v1");
        const accounts = saved ? JSON.parse(saved) : [];
        const emailLower = (form.email || "").trim().toLowerCase();
        const passClean = (form.password || "").trim();

        if (mode === "setup") {
          if (accounts.some((a) => a.email.toLowerCase() === emailLower)) {
            setError("Email guru sudah terdaftar. Silakan masuk.");
            setLoading(false);
            return;
          }
          const newGuru = {
            id: Date.now(),
            nama: form.nama.trim() || "Guru",
            email: emailLower,
            password: passClean,
            mataPelajaran: form.mataPelajaran || "Matematika",
            sekolah: form.sekolah.trim() || "Sekolah",
          };
          localStorage.setItem(
            "dolan_teacher_accounts_v1",
            JSON.stringify([...accounts, newGuru])
          );
          sessionStorage.setItem(TOKEN_KEY, `local-token-${newGuru.id}`);
          sessionStorage.setItem(GURU_KEY, JSON.stringify(newGuru));
          navigate("/smartboard/home", { replace: true });
        } else {
          const found = accounts.find(
            (a) =>
              a.email.toLowerCase() === emailLower &&
              (a.password || "").trim() === passClean
          );
          if (!found) {
            setError("Email atau kata sandi salah, atau akun belum dibuat.");
            setLoading(false);
            return;
          }
          sessionStorage.setItem(TOKEN_KEY, `local-token-${found.id}`);
          sessionStorage.setItem(GURU_KEY, JSON.stringify(found));
          navigate("/smartboard/home", { replace: true });
        }
      } catch {
        setError("Gagal memproses akun lokal.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="smartboard-shell">
      <header className="smartboard-header">
        <div className="smartboard-brand">
          <span className="smartboard-brand-mark">A</span>
          <span>ASALink Arena</span>
        </div>
        <span className="smartboard-room-label">Smartboard · Ruang kelas</span>
      </header>

      <h1 className="smartboard-page-title">
        {mode === "setup" ? "Buat akun guru" : "Masuk sebagai guru"}
      </h1>

      <div className="smartboard-login-grid">
        <section className="smartboard-login-info">
          <div className="smartboard-qr-placeholder" aria-hidden="true">A</div>
          <div>
            <span className="smartboard-eyebrow">TERHUBUNG KE DATA SEKOLAH</span>
            <h2>Kelola sesi dari layar kelas</h2>
            <p>
              Masuk menggunakan akun guru. Daftar sesi dan kelas akan dimuat dari
              backend DOLAN yang terhubung ke MySQL.
            </p>
            <p className="smartboard-login-hint">
              Pastikan backend berjalan dan database sudah dimigrasikan sebelum masuk.
            </p>
          </div>
        </section>

        <form className="smartboard-auth-card" onSubmit={submit}>
          <h2>{mode === "setup" ? "Daftarkan akun guru pertama" : "Masuk dengan akun"}</h2>

          {mode === "setup" && (
            <>
              <label>
                Nama guru
                <input
                  autoComplete="name"
                  required
                  value={form.nama}
                  onChange={(event) => setForm((current) => ({ ...current, nama: event.target.value }))}
                />
              </label>
              <label>
                Mata pelajaran
                <input
                  required
                  value={form.mataPelajaran}
                  onChange={(event) => setForm((current) => ({ ...current, mataPelajaran: event.target.value }))}
                />
              </label>
              <label>
                Sekolah
                <input
                  required
                  value={form.sekolah}
                  onChange={(event) => setForm((current) => ({ ...current, sekolah: event.target.value }))}
                />
              </label>
            </>
          )}

          <label>
            Email guru
            <input
              type="email"
              autoComplete="username"
              required
              placeholder="nama@sekolah.sch.id"
              value={form.email}
              onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
            />
          </label>
          <label>
            Kata sandi
            <input
              type="password"
              autoComplete={mode === "setup" ? "new-password" : "current-password"}
              minLength={mode === "setup" ? 6 : undefined}
              required
              value={form.password}
              onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
            />
          </label>

          {error && <p className="smartboard-error" role="alert">{error}</p>}

          <button className="smartboard-primary-button" type="submit" disabled={loading}>
            {loading ? "Memeriksa akun…" : mode === "setup" ? "Buat akun" : "Masuk"}
          </button>

          <button
            className="smartboard-text-button"
            type="button"
            onClick={() => {
              setMode((current) => current === "login" ? "setup" : "login");
              setError("");
            }}
          >
            {mode === "setup" ? "Kembali ke halaman masuk" : "Belum ada akun? Buat akun guru pertama"}
          </button>
        </form>
      </div>
    </main>
  );
}
