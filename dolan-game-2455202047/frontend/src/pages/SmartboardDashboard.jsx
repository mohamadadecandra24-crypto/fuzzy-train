import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ambilKelasGuru, ambilSesiGuru, formatKodePin } from "../api/game";
import { GURU_KEY, TOKEN_KEY } from "./SmartboardLogin";

function formatSchedule(value) {
  if (!value) return "Belum dijadwalkan";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Waktu tidak tersedia";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function SessionCard({ session, studentCount, onOpen }) {
  const supported = session.template === "rebut_sawah";
  const gameName = supported ? "Territory Grid" : "Speed Clash";
  return (
    <article className="smartboard-session-card">
      <div className="smartboard-game-icon">
        {supported ? "TG" : "SC"}
      </div>
      <div className="smartboard-session-detail">
        <div className="smartboard-session-title">{session.nama}</div>
        <div className="smartboard-session-meta">
          {gameName} · {session.kuis} · {session.kelas} · {session.mode === "arena" ? "Mode Arena" : "Mode Latihan"}
        </div>
        <div className="smartboard-session-meta">
          {formatSchedule(session.jadwal)} · {studentCount} siswa terdaftar
        </div>
        <span className={`smartboard-status ${session.status === "berlangsung" ? "is-live" : ""}`}>
          {session.status === "berlangsung" ? "Sedang berlangsung" : "Siap dimainkan"}
        </span>
      </div>
      <button
        type="button"
        className="smartboard-primary-button smartboard-open-button"
        disabled={!supported}
        onClick={() => onOpen(session.kodeRoom)}
      >
        {supported ? "Buka di layar" : "Belum didukung"}
      </button>
    </article>
  );
}

export default function SmartboardDashboard() {
  const navigate = useNavigate();
  const token = sessionStorage.getItem(TOKEN_KEY);
  const [guru] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(GURU_KEY) || "{}");
    } catch {
      return {};
    }
  });
  const [sessions, setSessions] = useState([]);
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const load = async () => {
      try {
        const [sessionResponse, classResponse] = await Promise.all([
          ambilSesiGuru(token),
          ambilKelasGuru(token),
        ]);
        if (!active) return;
        const sessionData = sessionResponse?.data;
        const classData = classResponse?.data;
        if (!Array.isArray(sessionData) || !Array.isArray(classData)) {
          throw new Error("Format data sesi atau kelas dari server tidak valid.");
        }
        setSessions(sessionData);
        setClasses(classData);
        setError("");
      } catch (loadError) {
        if (active) setError(loadError.message || "Tidak dapat memuat sesi.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    const interval = window.setInterval(load, 10000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [token]);

  if (!token) return <Navigate to="/smartboard" replace />;

  const activeSessions = sessions.filter((session) => session.status !== "selesai");
  const history = sessions.filter((session) => session.status === "selesai").slice(0, 5);
  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(GURU_KEY);
    navigate("/smartboard", { replace: true });
  };

  return (
    <main className="smartboard-shell">
      <header className="smartboard-header">
        <div className="smartboard-brand">
          <span className="smartboard-brand-mark">A</span>
          <span>ASALink Arena</span>
        </div>
        <div className="smartboard-user">
          <span>{guru.nama || guru.email} · {guru.mataPelajaran || "Guru"}</span>
          <button type="button" className="smartboard-outline-button" onClick={logout}>Keluar</button>
        </div>
      </header>

      <section className="smartboard-welcome">
        <h1>Selamat datang, siap main?</h1>
        <p>Sesi yang dibuat untuk akun guru ini akan muncul di layar.</p>
      </section>

      {error && <p className="smartboard-error" role="alert">{error}</p>}

      <div className="smartboard-dashboard-grid">
        <section>
          <h2 className="smartboard-section-heading">Sesi siap dimainkan</h2>
          {loading ? (
            <div className="smartboard-empty">Memuat sesi dari server…</div>
          ) : activeSessions.length ? (
            <div className="smartboard-session-list">
              {activeSessions.map((session) => {
                const activeClass = classes.find((item) => item.id === session.kelasId);
                return (
                  <SessionCard
                    key={session.id}
                    session={session}
                    studentCount={activeClass?.jumlahSiswa || 0}
                    onOpen={(pin) => navigate(`/smartboard/live/${encodeURIComponent(pin)}`)}
                  />
                );
              })}
            </div>
          ) : (
            <div className="smartboard-empty">
              Belum ada sesi untuk akun ini. Buat sesi dan pastikan template yang dipilih adalah Rebut Sawah.
            </div>
          )}
        </section>

        <aside className="smartboard-side-column">
          <section className="smartboard-side-card">
            <h2>Kelas aktif</h2>
            {classes.length ? (
              classes.slice(0, 3).map((item) => (
                <div className="smartboard-class-row" key={item.id}>
                  <strong>{item.nama}</strong>
                  <span>{item.jumlahSiswa} siswa terdaftar</span>
                </div>
              ))
            ) : (
              <p>Belum ada kelas terhubung ke akun ini.</p>
            )}
          </section>

          <section className="smartboard-side-card">
            <h2>Riwayat sesi</h2>
            {history.length ? history.map((session) => (
              <div className="smartboard-history-row" key={session.id}>
                <span>{session.kuis} · {session.kelas}</span>
                <span>{formatSchedule(session.jadwal)}</span>
              </div>
            )) : <p>Sesi yang selesai akan tercatat di sini.</p>}
          </section>
        </aside>
      </div>

      <p className="smartboard-footer-note">
        Kode ruang tampil pada layar permainan. Data sesi diperbarui otomatis setiap 10 detik.
        Contoh kode: {formatKodePin(activeSessions[0]?.kodeRoom)}
      </p>
    </main>
  );
}
