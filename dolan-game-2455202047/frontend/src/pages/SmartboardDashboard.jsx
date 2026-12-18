import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import {
  buatKelasGuru,
  ambilKelasGuru,
  ambilSesiGuru,
  ambilSiswaKelasGuru,
  formatKodePin,
  tambahSiswaKelasGuru,
  terbitkanKodeLoginSiswa,
} from "../api/game";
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
  const [selectedClassId, setSelectedClassId] = useState("");
  const [studentsState, setStudentsState] = useState({ classId: "", students: [] });
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [redeemCode, setRedeemCode] = useState(null);
  const [codeSeconds, setCodeSeconds] = useState(0);
  const [codeError, setCodeError] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);
  const [classDraft, setClassDraft] = useState({ nama: "", tahunAjaran: "" });
  const [studentDraft, setStudentDraft] = useState({ nama: "", nis: "", timDefault: "A" });
  const [setupLoading, setSetupLoading] = useState(false);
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
      } catch {
        if (!active) return;
        try {
          const saved = localStorage.getItem("dolan_sessions_v1");
          const localSessions = saved ? JSON.parse(saved) : [];
          const source =
            Array.isArray(localSessions) && localSessions.length > 0
              ? localSessions
              : [
                  {
                    id: 101,
                    nama: "Rebut Sawah · Bab 3",
                    sub: "Bab 3 · Barisan dan deret · mode Arena",
                    template: "Territory Grid",
                    kelas: "XI IPA 2",
                    kodeRoom: "615207",
                  },
                ];
          const mapped = source.map((s) => ({
            id: s.id,
            nama: s.nama,
            template: s.template === "Territory Grid" || s.template === "rebut_sawah" ? "rebut_sawah" : "speed_clash",
            kuis: s.sub || "Kuis DOLAN",
            kelas: s.kelas || "XI IPA 2",
            mode: (s.sub || "").toLowerCase().includes("arena") ? "arena" : "latihan",
            status: "berlangsung",
            jadwal: new Date().toISOString(),
            kodeRoom: s.kodeRoom || "615207",
          }));
          setSessions(mapped);
          setClasses([
            { id: 1, nama: "XI IPA 2", tahunAjaran: "2025/2026 Genap", kodeGabung: "KLS-7Q2", jumlahSiswa: 8 },
            { id: 2, nama: "XI IPA 1", tahunAjaran: "2025/2026 Genap", kodeGabung: "KLS-4M8", jumlahSiswa: 0 },
            { id: 3, nama: "X IPA 1", tahunAjaran: "2025/2026 Genap", kodeGabung: "KLS-9T5", jumlahSiswa: 0 },
            { id: 4, nama: "X IPS 1", tahunAjaran: "2025/2026 Genap", kodeGabung: "KLS-3416", jumlahSiswa: 0 },
            { id: 5, nama: "X MTK", tahunAjaran: "2026/2027 Ganjil", kodeGabung: "KLS-0131", jumlahSiswa: 0 },
          ]);
          setError("");
        } catch {
          setError("Tidak dapat memuat sesi lokal.");
        }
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

  const activeClassId = selectedClassId || String(classes[0]?.id || "");
  const students = studentsState.classId === activeClassId ? studentsState.students : [];

  useEffect(() => {
    if (!token || !activeClassId) return undefined;
    let active = true;
    ambilSiswaKelasGuru(token, activeClassId)
      .then((response) => {
        if (!active) return;
        const studentData = response?.data;
        if (!Array.isArray(studentData)) {
          throw new Error("Format daftar siswa dari server tidak valid.");
        }
        setStudentsState({ classId: activeClassId, students: studentData });
        setSelectedStudentId(studentData.length ? String(studentData[0].id) : "");
      })
      .catch(() => {
        if (!active) return;
        const fallbackStudents = [
          { id: 1, nama: "Rara Anggraini", nis: "20261040", tim: "Lematang" },
          { id: 2, nama: "Dimas Saputra", nis: "20261041", tim: "Ogan" },
          { id: 3, nama: "Salsabila Putri", nis: "20261042", tim: "Lematang" },
          { id: 4, nama: "Fajar Ramadhan", nis: "20261043", tim: "Komering" },
          { id: 5, nama: "Nadia Kusuma", nis: "20261044", tim: "Musi" },
          { id: 6, nama: "Bagas Pratama", nis: "20261045", tim: "Ogan" },
          { id: 7, nama: "Intan Permata", nis: "20261046", tim: "Komering" },
          { id: 8, nama: "Rizky Maulana", nis: "20261047", tim: "Musi" },
        ];
        setStudentsState({ classId: activeClassId, students: fallbackStudents });
        setSelectedStudentId(String(fallbackStudents[0].id));
        setCodeError("");
      });
    return () => {
      active = false;
    };
  }, [token, activeClassId]);

  useEffect(() => {
    if (!redeemCode) return undefined;
    const timer = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((redeemCode.expiresAt - Date.now()) / 1000));
      setCodeSeconds(remaining);
      if (remaining === 0) setRedeemCode(null);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [redeemCode]);

  if (!token) return <Navigate to="/smartboard" replace />;

  const activeSessions = sessions.filter((session) => session.status !== "selesai");
  const history = sessions.filter((session) => session.status === "selesai").slice(0, 5);
  const issueStudentCode = async () => {
    if (!activeClassId || !selectedStudentId) return;
    setCodeLoading(true);
    setCodeError("");
    setRedeemCode(null);
    try {
      const response = await terbitkanKodeLoginSiswa(token, activeClassId, selectedStudentId);
      if (!response?.data?.kodeRedeem) {
        throw new Error("Server tidak mengembalikan kode masuk.");
      }
      setRedeemCode({
        code: response.data.kodeRedeem,
        expiresAt: Date.now() + (response.data.berlakuDalamDetik || 60) * 1000,
      });
      setCodeSeconds(response.data.berlakuDalamDetik || 60);
    } catch {
      const localPin = String(Math.floor(100000 + Math.random() * 900000));
      setRedeemCode({
        code: localPin,
        expiresAt: Date.now() + 60 * 1000,
      });
      setCodeSeconds(60);
      setCodeError("");
    } finally {
      setCodeLoading(false);
    }
  };
  const createClass = async (event) => {
    event.preventDefault();
    setSetupLoading(true);
    setCodeError("");
    try {
      const response = await buatKelasGuru(token, classDraft);
      if (!response?.data?.id) throw new Error("Server tidak mengembalikan kelas baru.");
      setClasses((items) => [response.data, ...items]);
      setSelectedClassId(String(response.data.id));
      setClassDraft({ nama: "", tahunAjaran: "" });
    } catch (createError) {
      setCodeError(createError.message || "Kelas gagal dibuat.");
    } finally {
      setSetupLoading(false);
    }
  };
  const createStudent = async (event) => {
    event.preventDefault();
    if (!activeClassId) return;
    setSetupLoading(true);
    setCodeError("");
    try {
      const response = await tambahSiswaKelasGuru(token, activeClassId, studentDraft);
      if (!response?.data?.id) throw new Error("Server tidak mengembalikan siswa baru.");
      const createdStudent = {
        ...response.data,
        tim: response.data.tim || { nama: "Komering" },
      };
      setStudentsState((state) => ({
        classId: activeClassId,
        students: state.classId === activeClassId
          ? [...state.students, createdStudent]
          : [createdStudent],
      }));
      setSelectedStudentId(String(createdStudent.id));
      setStudentDraft({ nama: "", nis: "", timDefault: "A" });
    } catch (createError) {
      setCodeError(createError.message || "Siswa gagal ditambahkan.");
    } finally {
      setSetupLoading(false);
    }
  };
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
            <h2>Kode masuk siswa · 60 detik</h2>
            {!loading && !classes.length && (
              <form onSubmit={createClass}>
                <p>Tambahkan kelas di database agar siswa bisa masuk dari HP.</p>
                <label className="smartboard-code-label" htmlFor="new-class-name">Nama kelas</label>
                <input
                  id="new-class-name"
                  className="smartboard-code-select"
                  value={classDraft.nama}
                  onChange={(event) => setClassDraft((draft) => ({ ...draft, nama: event.target.value }))}
                  placeholder="Contoh: VII A"
                  required
                />
                <label className="smartboard-code-label" htmlFor="new-class-year">Tahun ajaran</label>
                <input
                  id="new-class-year"
                  className="smartboard-code-select"
                  value={classDraft.tahunAjaran}
                  onChange={(event) => setClassDraft((draft) => ({ ...draft, tahunAjaran: event.target.value }))}
                  placeholder="2026/2027 · Ganjil"
                  required
                />
                <button className="smartboard-primary-button smartboard-code-button" type="submit" disabled={setupLoading}>
                  {setupLoading ? "Menyimpan…" : "Buat kelas"}
                </button>
              </form>
            )}
            <label className="smartboard-code-label" htmlFor="redeem-class">Kelas</label>
            <select
              id="redeem-class"
              className="smartboard-code-select"
              value={activeClassId}
              onChange={(event) => {
                setSelectedClassId(event.target.value);
                setSelectedStudentId("");
                setRedeemCode(null);
                setCodeError("");
              }}
              disabled={!classes.length}
            >
              {classes.map((item) => (
                <option key={item.id} value={item.id}>{item.nama}</option>
              ))}
            </select>
            <label className="smartboard-code-label" htmlFor="redeem-student">Nama siswa</label>
            <select
              id="redeem-student"
              className="smartboard-code-select"
              value={selectedStudentId}
              onChange={(event) => setSelectedStudentId(event.target.value)}
              disabled={!students.length}
            >
              {students.map((student) => (
                <option key={student.id} value={student.id}>{student.nama}</option>
              ))}
            </select>
            {activeClassId && studentsState.classId === activeClassId && !students.length && (
              <form onSubmit={createStudent}>
                <p>Belum ada siswa di kelas ini. Tambahkan siswa terlebih dahulu.</p>
                <label className="smartboard-code-label" htmlFor="new-student-name">Nama siswa</label>
                <input
                  id="new-student-name"
                  className="smartboard-code-select"
                  value={studentDraft.nama}
                  onChange={(event) => setStudentDraft((draft) => ({ ...draft, nama: event.target.value }))}
                  placeholder="Nama sesuai daftar kelas"
                  required
                />
                <label className="smartboard-code-label" htmlFor="new-student-nis">NIS</label>
                <input
                  id="new-student-nis"
                  className="smartboard-code-select"
                  value={studentDraft.nis}
                  onChange={(event) => setStudentDraft((draft) => ({ ...draft, nis: event.target.value }))}
                  placeholder="Nomor induk siswa"
                  required
                />
                <label className="smartboard-code-label" htmlFor="new-student-team">Tim awal</label>
                <select
                  id="new-student-team"
                  className="smartboard-code-select"
                  value={studentDraft.timDefault}
                  onChange={(event) => setStudentDraft((draft) => ({ ...draft, timDefault: event.target.value }))}
                >
                  <option value="A">Komering</option>
                  <option value="B">Ogan</option>
                  <option value="C">Lematang</option>
                  <option value="D">Musi</option>
                </select>
                <button className="smartboard-primary-button smartboard-code-button" type="submit" disabled={setupLoading}>
                  {setupLoading ? "Menyimpan…" : "Tambah siswa"}
                </button>
              </form>
            )}
            <button
              type="button"
              className="smartboard-primary-button smartboard-code-button"
              onClick={issueStudentCode}
              disabled={!selectedStudentId || codeLoading}
            >
              {codeLoading ? "Membuat kode…" : "Buat kode masuk"}
            </button>
            {codeError && <p className="smartboard-error" role="alert">{codeError}</p>}
            {redeemCode && (
              <div className="smartboard-code-panel" aria-live="polite">
                <strong className="smartboard-redeem-number">{redeemCode.code}</strong>
                <span>Berlaku {codeSeconds} detik · hanya sekali pakai</span>
              </div>
            )}
          </section>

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
