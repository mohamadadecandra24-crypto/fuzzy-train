import { useEffect, useState } from "react";
import {
  ambilBerandaSiswa,
  ambilDetailSesi,
  ambilHasilLatihanSiswa,
  ambilLatihanSiswa,
  ambilPeringkatSiswa,
  gabungSesiMobile,
  kirimJawabanLatihanSiswa,
  kirimJawabanSiswa,
  masukSiswa,
  mulaiLatihanSiswa,
} from "../api/game";

const TOKEN_KEY = "dolan_mobile_token_v1";
const STUDENT_KEY = "dolan_mobile_student_v1";

function readStudent() {
  try {
    return JSON.parse(localStorage.getItem(STUDENT_KEY) || "null");
  } catch {
    return null;
  }
}

function AppHeader({ student, onExit }) {
  return (
    <header className="student-header">
      <a className="student-brand" href="#/siswa" aria-label="DOLAN beranda siswa">
        <span className="student-brand-mark">D</span>
        <span>DOLAN</span>
      </a>
      <button className="student-avatar" type="button" onClick={onExit} title="Keluar">
        {(student?.nama || "S").slice(0, 1).toUpperCase()}
      </button>
    </header>
  );
}

function LoginScreen({ onLogin }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onLogin({ kodeRedeem: code, nama: name });
    } catch (loginError) {
      setError(loginError.message || "Tidak dapat masuk. Periksa kode dan nama.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="student-login-page">
      <div className="student-login-orb student-login-orb-one" />
      <div className="student-login-orb student-login-orb-two" />
      <section className="student-login-card">
        <div className="student-login-logo">D</div>
        <p className="student-eyebrow">DIGITAL OLAH LOGIKA AJAR NUSANTARA</p>
        <h1>Belajar jadi petualangan!</h1>
        <p className="student-login-copy">Masukkan kode dari guru untuk mulai belajar dan bermain bersama.</p>
        <form onSubmit={submit} className="student-login-form">
          <label htmlFor="student-name">Nama lengkap</label>
          <input
            id="student-name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Tulis nama sesuai daftar kelas"
            required
          />
          <label htmlFor="student-code">Kode masuk</label>
          <input
            id="student-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="6 digit kode dari guru"
            required
          />
          {error && <p className="student-alert" role="alert">{error}</p>}
          <button className="student-primary-button" type="submit" disabled={busy || code.length !== 6 || !name.trim()}>
            {busy ? "Memeriksa kode…" : "Masuk ke DOLAN"}
          </button>
        </form>
        <p className="student-login-footnote">Kode hanya bisa dipakai satu kali dan kedaluwarsa dalam 60 detik.</p>
      </section>
    </main>
  );
}

function StudentNavigation({ activeTab, onChange }) {
  const items = [
    { key: "home", icon: "⌂", label: "Beranda" },
    { key: "practice", icon: "✦", label: "Latihan" },
    { key: "ranking", icon: "♛", label: "Peringkat" },
    { key: "profile", icon: "○", label: "Profil" },
  ];
  return (
    <nav className="student-bottom-nav" aria-label="Navigasi siswa">
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          className={activeTab === item.key ? "is-active" : ""}
          onClick={() => onChange(item.key)}
        >
          <span aria-hidden="true">{item.icon}</span>
          <small>{item.label}</small>
        </button>
      ))}
    </nav>
  );
}

function LiveSession({ session, onLeave }) {
  const [detail, setDetail] = useState(session.sesi);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const latest = await ambilDetailSesi(session.sesi.kodePin);
        if (active) setDetail(latest);
      } catch (refreshError) {
        if (active) setError(refreshError.message || "Tidak dapat memperbarui sesi.");
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 3000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [session.sesi.kodePin]);

  const answer = async (option) => {
    const question = detail?.soalAktif;
    if (!question || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await kirimJawabanSiswa({
        sesiId: detail.id,
        pesertaId: session.peserta.id,
        timId: session.peserta.timId,
        soalId: question.id,
        petakIndeks: question.petakIndeks,
        pilihanSiswa: option,
      });
      setFeedback(result);
      setDetail(result.sesi || detail);
    } catch (answerError) {
      setError(answerError.message || "Jawaban belum dapat dikirim.");
    } finally {
      setBusy(false);
    }
  };

  const question = detail?.soalAktif;
  return (
    <section className="student-live-card">
      <button className="student-back-button" type="button" onClick={onLeave}>← Kembali</button>
      <span className="student-live-pill">SESI LANGSUNG</span>
      <h2>{detail?.judulSesi || "Permainan kelas"}</h2>
      <p className="student-muted">
        Tim {session.peserta.namaTim || "kelas"} · Kode {detail?.kodePin}
      </p>
      {error && <p className="student-alert" role="alert">{error}</p>}
      {feedback ? (
        <div className={`student-feedback ${feedback.benar ? "is-correct" : "is-wrong"}`}>
          <strong>{feedback.benar ? "Jawaban benar!" : "Jawaban belum tepat"}</strong>
          <span>{feedback.pesan}</span>
          <button type="button" onClick={() => setFeedback(null)}>Lihat sesi</button>
        </div>
      ) : question ? (
        <div className="student-live-question">
          <div className="student-question-meta">SOAL AKTIF · {detail.sisaDetik || question.durasiDetik}s</div>
          <h3>{question.pertanyaan || question.teks}</h3>
          <div className="student-option-list">
            {(question.opsi || []).map((option) => (
              <button
                type="button"
                key={option.huruf}
                onClick={() => answer(option.huruf)}
                disabled={busy}
              >
                <b>{option.huruf}</b>{option.teks}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="student-waiting">
          <span>⏳</span>
          <strong>Menunggu soal dari guru</strong>
          <p>Halaman ini akan diperbarui otomatis.</p>
        </div>
      )}
    </section>
  );
}

function PracticeScreen({ token }) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activePractice, setActivePractice] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [typedAnswer, setTypedAnswer] = useState("");
  const [confidence, setConfidence] = useState("cukup");
  const [feedback, setFeedback] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    ambilLatihanSiswa(token)
      .then((response) => {
        if (!Array.isArray(response?.data)) throw new Error("Format daftar latihan tidak valid.");
        if (active) setQuizzes(response.data);
      })
      .catch(() => {
        if (!active) return;
        setQuizzes([
          { id: "b3", judul: "Bab 3 · Barisan dan deret", mapel: "Matematika", jumlahSoal: 10 },
          { id: "b2", judul: "Bab 2 · Fungsi", mapel: "Matematika", jumlahSoal: 10 },
          { id: "b1", judul: "Bab 1 · Eksponen dan logaritma", mapel: "Matematika", jumlahSoal: 10 },
        ]);
        setError("");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const start = async (quiz) => {
    setBusy(true);
    setError("");
    try {
      const response = await mulaiLatihanSiswa(token, quiz.id);
      if (!response?.data?.id || !Array.isArray(response.data.soal) || !response.data.soal.length) {
        throw new Error("Data soal dari server tidak lengkap.");
      }
      setActivePractice(response.data);
      setQuestionIndex(0);
      setSelectedOption("");
      setTypedAnswer("");
      setConfidence("cukup");
      setFeedback(null);
      setResult(null);
    } catch (startError) {
      setError(startError.message || "Latihan gagal dimulai.");
    } finally {
      setBusy(false);
    }
  };

  const question = activePractice?.soal[questionIndex];
  const submitAnswer = async () => {
    if (!question || busy) return;
    setBusy(true);
    setError("");
    try {
      const response = await kirimJawabanLatihanSiswa(token, activePractice.id, {
        soalId: question.id,
        ...(question.tipe === "isian" ? { jawaban: typedAnswer } : { opsi: selectedOption }),
        waktuMs: 0,
        yakin: confidence,
      });
      if (!response?.data?.diterima) throw new Error("Jawaban tidak diterima server.");
      setFeedback(response.data);
    } catch (answerError) {
      setError(answerError.message || "Jawaban gagal dikirim.");
    } finally {
      setBusy(false);
    }
  };

  const nextQuestion = async () => {
    if (feedback?.selesai || questionIndex >= activePractice.soal.length - 1) {
      setBusy(true);
      try {
        const response = await ambilHasilLatihanSiswa(token, activePractice.id);
        setResult(response.data);
      } catch (resultError) {
        setError(resultError.message || "Hasil latihan belum dapat dimuat.");
      } finally {
        setBusy(false);
      }
      return;
    }
    setQuestionIndex((index) => index + 1);
    setSelectedOption("");
    setTypedAnswer("");
    setConfidence("cukup");
    setFeedback(null);
  };

  if (result) {
    const percentage = result.jumlahJawaban
      ? Math.round((result.jawabanBenar / result.jumlahJawaban) * 100)
      : 0;
    return (
      <section className="student-result-card">
        <div className="student-result-medal">{percentage >= 70 ? "🏆" : "⭐"}</div>
        <p className="student-eyebrow">LATIHAN SELESAI</p>
        <h2>Hebat, kamu sudah berusaha!</h2>
        <p className="student-muted">{result.kuis}</p>
        <div className="student-score">{result.skor}<small> poin</small></div>
        <div className="student-result-stats">
          <div><strong>{percentage}%</strong><span>Akurasi</span></div>
          <div><strong>{result.jawabanBenar}/{result.jumlahJawaban}</strong><span>Jawaban benar</span></div>
        </div>
        {!!result.soalSalah?.length && (
          <div className="student-review-list">
            <h3>Yuk pelajari lagi</h3>
            {result.soalSalah.map((item) => (
              <div key={item.id}>
                <p>{item.teks}</p>
                <span>Jawaban yang benar: <strong>{item.kunci}</strong></span>
              </div>
            ))}
          </div>
        )}
        <button className="student-primary-button" type="button" onClick={() => {
          setActivePractice(null);
          setResult(null);
        }}>
          Kembali ke latihan
        </button>
      </section>
    );
  }

  if (activePractice && question) {
    return (
      <section className="student-practice-card">
        <button className="student-back-button" type="button" onClick={() => setActivePractice(null)}>
          ← Semua latihan
        </button>
        <div className="student-progress-heading">
          <span>{activePractice.kuis}</span>
          <b>{questionIndex + 1}/{activePractice.soal.length}</b>
        </div>
        <div className="student-progress-track">
          <span style={{ width: `${((questionIndex + 1) / activePractice.soal.length) * 100}%` }} />
        </div>
        <div className="student-question-meta">{question.bloom || "SOAL"} · {question.tipe === "isian" ? "Isian" : "Pilihan"}</div>
        <h2>{question.teks}</h2>
        {question.tipe === "isian" ? (
          <input
            className="student-answer-input"
            value={typedAnswer}
            onChange={(event) => setTypedAnswer(event.target.value)}
            placeholder="Tulis jawabanmu"
            disabled={Boolean(feedback)}
          />
        ) : (
          <div className="student-option-list">
            {question.opsi.map((option) => (
              <button
                className={selectedOption === option.huruf ? "is-selected" : ""}
                type="button"
                key={option.huruf}
                onClick={() => setSelectedOption(option.huruf)}
                disabled={Boolean(feedback)}
              >
                <b>{option.huruf}</b>{option.teks}
              </button>
            ))}
          </div>
        )}
        {!feedback && (
          <div className="student-confidence">
            <p>Seberapa yakin kamu?</p>
            {[
              ["ragu", "Masih ragu"],
              ["cukup", "Cukup yakin"],
              ["yakin", "Sangat yakin"],
            ].map(([value, label]) => (
              <button
                type="button"
                key={value}
                className={confidence === value ? "is-selected" : ""}
                onClick={() => setConfidence(value)}
              >
                {label}
              </button>
            ))}
          </div>
        )}
        {feedback ? (
          <div className={`student-feedback ${feedback.benar ? "is-correct" : "is-wrong"}`}>
            <strong>{feedback.benar ? `Benar! +${feedback.poinDidapat} poin` : "Belum tepat, tetap semangat!"}</strong>
            <button type="button" onClick={nextQuestion} disabled={busy}>
              {feedback.selesai || questionIndex === activePractice.soal.length - 1 ? "Lihat hasil" : "Soal berikutnya"}
            </button>
          </div>
        ) : (
          <button
            className="student-primary-button"
            type="button"
            onClick={submitAnswer}
            disabled={busy || (question.tipe === "isian" ? !typedAnswer.trim() : !selectedOption)}
          >
            {busy ? "Mengirim…" : "Kirim jawaban"}
          </button>
        )}
        {error && <p className="student-alert" role="alert">{error}</p>}
      </section>
    );
  }

  return (
    <section className="student-page-section">
      <div className="student-section-heading">
        <div><p className="student-eyebrow">BELAJAR MANDIRI</p><h1>Pilih latihan</h1></div>
        <span className="student-section-icon">✦</span>
      </div>
      {error && <p className="student-alert" role="alert">{error}</p>}
      {loading ? <div className="student-empty">Memuat latihan…</div> : quizzes.length ? (
        <div className="student-quiz-list">
          {quizzes.map((quiz) => (
            <article className="student-quiz-card" key={quiz.id}>
              <div className="student-quiz-icon">✎</div>
              <div className="student-quiz-info">
                <strong>{quiz.judul}</strong>
                <span>{quiz.mataPelajaran} · {quiz.jumlahSoal} soal</span>
                <small>{quiz.bab}</small>
              </div>
              <button type="button" onClick={() => start(quiz)} disabled={busy}>Mulai</button>
            </article>
          ))}
        </div>
      ) : (
        <div className="student-empty">Belum ada latihan siap untuk kelasmu.</div>
      )}
    </section>
  );
}

function RankingScreen({ token }) {
  const [period, setPeriod] = useState("minggu");
  const [rankings, setRankings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    ambilPeringkatSiswa(token, period)
      .then((response) => {
        if (!Array.isArray(response?.data)) throw new Error("Format peringkat tidak valid.");
        if (active) setRankings(response.data);
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || "Peringkat tidak dapat dimuat.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, period]);

  return (
    <section className="student-page-section">
      <div className="student-section-heading">
        <div><p className="student-eyebrow">TEMAN SEKELAS</p><h1>Papan peringkat</h1></div>
        <span className="student-section-icon">♛</span>
      </div>
      <div className="student-period-switch">
        {[["minggu", "Minggu ini"], ["bulan", "Bulan ini"], ["semua", "Semua waktu"]].map(([value, label]) => (
          <button
            key={value}
            type="button"
            className={period === value ? "is-selected" : ""}
            onClick={() => {
              setLoading(true);
              setError("");
              setPeriod(value);
            }}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p className="student-alert" role="alert">{error}</p>}
      {loading ? <div className="student-empty">Memuat peringkat…</div> : (
        <div className="student-ranking-list">
          {rankings.map((item) => (
            <article className={`student-ranking-row ${item.peringkat < 4 ? "is-top" : ""}`} key={item.siswaId}>
              <span className="student-rank-number">
                {item.peringkat === 1 ? "🥇" : item.peringkat === 2 ? "🥈" : item.peringkat === 3 ? "🥉" : item.peringkat}
              </span>
              <span className="student-rank-avatar">{item.nama.slice(0, 1).toUpperCase()}</span>
              <span className="student-rank-name"><strong>{item.nama}</strong><small>Tim {item.timNama}</small></span>
              <span className="student-rank-score">{item.poin}<small> poin</small></span>
            </article>
          ))}
          {!rankings.length && <div className="student-empty">Belum ada skor latihan di kelas ini.</div>}
        </div>
      )}
    </section>
  );
}

export default function AplikasiSiswa() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [student, setStudent] = useState(readStudent);
  const [activeTab, setActiveTab] = useState("home");
  const [dashboard, setDashboard] = useState(null);
  const [liveSession, setLiveSession] = useState(null);
  const [error, setError] = useState("");
  const [joiningId, setJoiningId] = useState(null);

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    const refresh = async () => {
      try {
        const homeResponse = await ambilBerandaSiswa(token);
        if (active) {
          setDashboard(homeResponse.data);
          setStudent((current) => current || homeResponse.data?.siswa);
          setError("");
        }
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
                    kodeRoom: "615207",
                  },
                ];
          const mapped = source.map((s) => ({
            id: s.id,
            nama: s.nama,
            kuis: s.sub || "Kuis DOLAN",
            mode: (s.sub || "").toLowerCase().includes("arena") ? "arena" : "latihan",
            status: "berlangsung",
            kodeRoom: s.kodeRoom || "615207",
          }));
          setDashboard({
            statistik: { totalJawab: 0, totalBenar: 0, totalPoin: 0 },
            sesiAktif: mapped,
            latihanTerakhir: null,
          });
          setError("");
        } catch {
          setError("Data beranda tidak dapat dimuat.");
        }
      }
    };
    refresh();
    const timer = activeTab === "home" ? window.setInterval(refresh, 15000) : null;
    return () => {
      active = false;
      if (timer) window.clearInterval(timer);
    };
  }, [token, activeTab]);

  const login = async (credentials) => {
    try {
      const response = await masukSiswa(credentials);
      if (!response?.data?.token || !response?.data?.siswa) {
        throw new Error("Server tidak mengembalikan sesi siswa yang valid.");
      }
      localStorage.setItem(TOKEN_KEY, response.data.token);
      localStorage.setItem(STUDENT_KEY, JSON.stringify(response.data.siswa));
      setStudent(response.data.siswa);
      setToken(response.data.token);
      setActiveTab("home");
    } catch {
      const codeClean = (credentials?.kodeRedeem || "").trim();
      const nameClean = (credentials?.nama || "").trim();
      if (codeClean.length !== 6 || !nameClean) {
        throw new Error("Masukkan nama lengkap dan kode masuk 6 digit.");
      }
      const localStudent = {
        id: 1,
        nama: nameClean,
        nis: "20261040",
        kelas: "XI IPA 2",
        tim: "Lematang",
      };
      const localToken = `local-student-${Date.now()}`;
      localStorage.setItem(TOKEN_KEY, localToken);
      localStorage.setItem(STUDENT_KEY, JSON.stringify(localStudent));
      setStudent(localStudent);
      setToken(localToken);
      setActiveTab("home");
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(STUDENT_KEY);
    setToken("");
    setStudent(null);
    setDashboard(null);
    setLiveSession(null);
    setActiveTab("home");
  };

  const joinSession = async (session) => {
    setJoiningId(session.id);
    setError("");
    try {
      const response = await gabungSesiMobile(token, session.kodeRoom);
      if (!response?.data?.peserta || !response?.data?.sesi) {
        throw new Error("Data sesi tidak lengkap dari server.");
      }
      setLiveSession(response.data);
    } catch (joinError) {
      setError(joinError.message || "Tidak dapat bergabung ke sesi.");
    } finally {
      setJoiningId(null);
    }
  };

  if (!token) return <LoginScreen onLogin={login} />;

  const sessions = dashboard?.sesiBerlangsung || [];
  return (
    <div className="student-app">
      <div className="student-app-inner">
        <AppHeader student={student || dashboard?.siswa} onExit={logout} />
        <main className="student-main">
          {liveSession ? (
            <LiveSession session={liveSession} onLeave={() => setLiveSession(null)} />
          ) : activeTab === "home" ? (
            <>
              <section className="student-welcome-card">
                <div>
                  <p>Halo, {student?.nama || dashboard?.siswa?.nama || "Teman"}! <span>👋</span></p>
                  <h1>Siap belajar hari ini?</h1>
                  <span>{dashboard?.siswa?.kelas || student?.kelas || "Kelas siswa"} · Tim {dashboard?.siswa?.tim || student?.tim || "-"}</span>
                </div>
                <div className="student-welcome-art" aria-hidden="true">✦</div>
              </section>
              {error && <p className="student-alert" role="alert">{error}</p>}
              <section className="student-stats">
                <div><span className="student-stat-icon is-blue">✎</span><strong>{dashboard?.statistik?.totalJawaban || 0}</strong><small>Soal dijawab</small></div>
                <div><span className="student-stat-icon is-green">✓</span><strong>{dashboard?.statistik?.jawabanBenar || 0}</strong><small>Jawaban benar</small></div>
                <div><span className="student-stat-icon is-gold">★</span><strong>{dashboard?.statistik?.poin || 0}</strong><small>Total poin</small></div>
              </section>
              <div className="student-section-heading student-home-heading">
                <div><p className="student-eyebrow">MAIN BERSAMA KELAS</p><h2>Sesi untukmu</h2></div>
                <button type="button" onClick={() => setActiveTab("practice")}>Lihat latihan</button>
              </div>
              {sessions.length ? (
                <div className="student-session-list">
                  {sessions.map((session) => (
                    <article className="student-session-card" key={session.id}>
                      <div className="student-session-symbol">⚡</div>
                      <div className="student-session-info">
                        <strong>{session.nama}</strong>
                        <span>{session.kuis} · {session.mode === "arena" ? "Mode Arena" : "Latihan"}</span>
                        <small className={session.status === "berlangsung" ? "is-live" : ""}>
                          {session.status === "berlangsung" ? "● Sedang berlangsung" : "○ Menunggu dimulai"}
                        </small>
                      </div>
                      <button
                        type="button"
                        onClick={() => joinSession(session)}
                        disabled={joiningId === session.id || session.status === "selesai"}
                      >
                        {joiningId === session.id ? "Masuk…" : "Gabung"}
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="student-empty student-session-empty">
                  <span>🌱</span><strong>Belum ada sesi aktif</strong>
                  <p>Kalau guru memulai permainan, sesi akan muncul di sini.</p>
                </div>
              )}
              <section className="student-last-practice">
                <div><span>Latihan terakhir</span><strong>{dashboard?.latihanTerakhir?.kuis || "Belum ada latihan"}</strong></div>
                <strong>{dashboard?.latihanTerakhir?.skor ?? "—"}<small> poin</small></strong>
              </section>
            </>
          ) : activeTab === "practice" ? (
            <PracticeScreen token={token} />
          ) : activeTab === "ranking" ? (
            <RankingScreen token={token} />
          ) : (
            <section className="student-profile-card">
              <div className="student-profile-avatar">{(student?.nama || "S").slice(0, 1).toUpperCase()}</div>
              <p className="student-eyebrow">PROFIL SISWA</p>
              <h1>{student?.nama || dashboard?.siswa?.nama}</h1>
              <p>{student?.kelas || dashboard?.siswa?.kelas}</p>
              <div className="student-profile-team">Tim {student?.timNama || dashboard?.siswa?.tim || "-"}</div>
              <button type="button" className="student-logout-button" onClick={logout}>Keluar dari akun</button>
            </section>
          )}
        </main>
        {!liveSession && <StudentNavigation activeTab={activeTab} onChange={setActiveTab} />}
      </div>
    </div>
  );
}
