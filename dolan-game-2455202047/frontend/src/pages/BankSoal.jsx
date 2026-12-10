import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const initialQuizzes = [
  {
    id: "b3",
    code: "B3",
    badgeBg: "#fef3c7",
    badgeColor: "#d97706",
    title: "Bab 3 · Barisan dan deret",
    subject: "Matematika",
    grade: "Kelas XI",
    count: 24,
    status: "Siap",
    bloom: { low: 45, mid: 35, hots: 20 },
  },
  {
    id: "b2",
    code: "B2",
    badgeBg: "#e0e7ff",
    badgeColor: "#4f46e5",
    title: "Bab 2 · Fungsi",
    subject: "Matematika",
    grade: "Kelas X",
    count: 30,
    status: "Siap",
    bloom: { low: 50, mid: 30, hots: 20 },
  },
  {
    id: "b1",
    code: "B1",
    badgeBg: "#ccfbf1",
    badgeColor: "#0f766e",
    title: "Bab 1 · Eksponen dan logaritma",
    subject: "Matematika",
    grade: "Kelas X",
    count: 12,
    status: "Draf",
    bloom: { low: 55, mid: 25, hots: 20 },
  },
  {
    id: "bio",
    code: "BIO",
    badgeBg: "#fce7f3",
    badgeColor: "#be185d",
    title: "Sistem gerak manusia",
    subject: "Biologi",
    grade: "Kelas XI",
    count: 18,
    status: "Siap",
    bloom: { low: 40, mid: 35, hots: 25 },
  },
  {
    id: "sej",
    code: "SEJ",
    badgeBg: "#fef3c7",
    badgeColor: "#b45309",
    title: "Pergerakan nasional",
    subject: "Sejarah",
    grade: "Kelas XI",
    count: 9,
    status: "Draf",
    bloom: { low: 50, mid: 30, hots: 20 },
  },
];

const initialQuestions = [
  {
    id: 1,
    quizId: "b3",
    no: 1,
    text: "Suku ke-5 barisan aritmetika 3, 7, 11, ... adalah?",
    bloom: "C2",
    bloomBg: "#fef3c7",
    bloomColor: "#d97706",
    type: "Pilihan ganda",
    duration: "20 dtk",
  },
  {
    id: 2,
    quizId: "b3",
    no: 2,
    text: "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
    bloom: "C3",
    bloomBg: "#d1fae5",
    bloomColor: "#059669",
    type: "Pilihan ganda",
    duration: "30 dtk",
  },
  {
    id: 3,
    quizId: "b3",
    no: 3,
    text: "Rasio barisan geometri 5, 15, 45, ... adalah 3.",
    bloom: "C1",
    bloomBg: "#fef3c7",
    bloomColor: "#b45309",
    type: "Benar/salah",
    duration: "15 dtk",
  },
  {
    id: 4,
    quizId: "b3",
    no: 4,
    text: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?",
    bloom: "C4",
    bloomBg: "#e0e7ff",
    bloomColor: "#4f46e5",
    type: "Isian singkat",
    duration: "45 dtk",
  },
];

const subjects = ["Semua", "Matematika", "Biologi", "Sejarah"];

export default function BankSoal() {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState(initialQuizzes);
  const [questions, setQuestions] = useState(initialQuestions);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Semua");
  const [selectedQuizId, setSelectedQuizId] = useState("b3");

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((q) => {
      const matchSubject =
        selectedSubject === "Semua" || q.subject === selectedSubject;
      const matchQuery =
        q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        q.grade.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSubject && matchQuery;
    });
  }, [quizzes, searchQuery, selectedSubject]);

  const activeQuiz =
    quizzes.find((q) => q.id === selectedQuizId) || quizzes[0];

  const activeQuestions = questions.filter((item) => item.quizId === activeQuiz?.id);

  const handleDeleteQuiz = (e, id) => {
    e.stopPropagation();
    const next = quizzes.filter((q) => q.id !== id);
    setQuizzes(next);
    if (selectedQuizId === id && next[0]) {
      setSelectedQuizId(next[0].id);
    }
  };

  const handleDeleteQuestion = (id) => {
    setQuestions((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddQuickQuiz = () => {
    const newId = `custom-${Date.now()}`;
    const created = {
      id: newId,
      code: "KUI",
      badgeBg: "#dbeafe",
      badgeColor: "#1d4ed8",
      title: `Kuis baru #${quizzes.length + 1}`,
      subject: selectedSubject === "Semua" ? "Matematika" : selectedSubject,
      grade: "Kelas XI",
      count: 0,
      status: "Draf",
      bloom: { low: 40, mid: 40, hots: 20 },
    };
    setQuizzes((prev) => [created, ...prev]);
    setSelectedQuizId(newId);
  };

  const handleAddQuickQuestion = () => {
    if (!activeQuiz) return;
    const nextNo = activeQuestions.length + 1;
    const added = {
      id: Date.now(),
      quizId: activeQuiz.id,
      no: nextNo,
      text: `Soal latihan baru #${nextNo} pada ${activeQuiz.title}`,
      bloom: "C2",
      bloomBg: "#fef3c7",
      bloomColor: "#d97706",
      type: "Pilihan ganda",
      duration: "25 dtk",
    };
    setQuestions((prev) => [...prev, added]);
    setQuizzes((prev) =>
      prev.map((q) =>
        q.id === activeQuiz.id ? { ...q, count: q.count + 1 } : q
      )
    );
  };

  return (
    <DashboardLayout>
      {/* Header Halaman */}
      <div className="page-top-bar">
        <div>
          <h1 className="page-main-title">Bank soal</h1>
          <p className="page-subtitle">
            Kuis adalah kumpulan soal per bab. Satu kuis bisa dipakai di banyak sesi game.
          </p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn-secondary-light"
            onClick={() => navigate("/soal/baru")}
          >
            + Tambah soal
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={handleAddQuickQuiz}
          >
            + Kuis baru
          </button>
        </div>
      </div>

      {/* Pencarian & Filter Mapel */}
      <div className="filter-toolbar">
        <input
          type="text"
          className="search-input"
          placeholder="Cari kuis atau bab..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {subjects.map((subj) => (
          <button
            key={subj}
            type="button"
            className={`filter-pill ${selectedSubject === subj ? "active" : ""}`}
            onClick={() => setSelectedSubject(subj)}
          >
            {subj}
          </button>
        ))}
      </div>

      {/* Grid Kuis / Bab */}
      <div className="quiz-grid">
        {filteredQuizzes.map((quiz) => {
          const isSelected = quiz.id === activeQuiz?.id;
          return (
            <div
              key={quiz.id}
              className={`quiz-card ${isSelected ? "selected" : ""}`}
              onClick={() => setSelectedQuizId(quiz.id)}
            >
              <div className="quiz-card-top">
                <div
                  className="icon-badge"
                  style={{ background: quiz.badgeBg, color: quiz.badgeColor }}
                >
                  {quiz.code}
                </div>
                <div>
                  <h2 className="quiz-title">{quiz.title}</h2>
                  <div className="quiz-meta">
                    {quiz.subject} · {quiz.grade}
                  </div>
                </div>
              </div>

              <div>
                <div className="quiz-status-row">
                  <span>{quiz.count} soal</span>
                  <span
                    className={`status-badge ${
                      quiz.status === "Siap" ? "status-ready" : "status-draft"
                    }`}
                  >
                    {quiz.status}
                  </span>
                </div>
                <div className="stacked-bar" aria-hidden="true">
                  <div
                    style={{
                      width: `${quiz.bloom.low}%`,
                      background: "#f59e0b",
                    }}
                  />
                  <div
                    style={{
                      width: `${quiz.bloom.mid}%`,
                      background: "#10b981",
                    }}
                  />
                  <div
                    style={{
                      width: `${quiz.bloom.hots}%`,
                      background: "#a5b4fc",
                    }}
                  />
                </div>
              </div>

              <div className="quiz-actions">
                <button
                  type="button"
                  className="btn-soft-blue"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedQuizId(quiz.id);
                  }}
                >
                  Lihat soal
                </button>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedQuizId(quiz.id);
                  }}
                >
                  Edit
                </button>
                <button
                  type="button"
                  className="btn-ghost-sm"
                  aria-label={`Hapus ${quiz.title}`}
                  onClick={(e) => handleDeleteQuiz(e, quiz.id)}
                >
                  🗑
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Legenda Level Bloom */}
      <div className="legend-row">
        <span>
          <i className="legend-dot" style={{ background: "#f59e0b" }} />
          C1–C2
        </span>
        <span>
          <i className="legend-dot" style={{ background: "#10b981" }} />
          C3
        </span>
        <span>
          <i className="legend-dot" style={{ background: "#a5b4fc" }} />
          C4–C6 (HOTS)
        </span>
      </div>

      {/* Daftar Soal dalam Kuis Terpilih */}
      {activeQuiz && (
        <section className="card">
          <div className="section-header">
            <div>
              <h2 className="section-title">
                Soal dalam kuis: {activeQuiz.title}
              </h2>
              <p className="page-subtitle" style={{ marginTop: 2 }}>
                {activeQuiz.subject} · {activeQuiz.grade} · {activeQuiz.count}{" "}
                soal (contoh ditampilkan sebagian)
              </p>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="btn-teal"
                style={{ padding: "9px 14px", borderRadius: 10 }}
                onClick={() => navigate(`/dolan?quiz=${activeQuiz.id}`)}
              >
                Pakai di sesi
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ padding: "9px 14px", borderRadius: 10, fontSize: 13 }}
                onClick={() => navigate("/soal/baru")}
              >
                + Tambah soal ke kuis
              </button>
            </div>
          </div>

          <div className="table-wrap">
            <table className="questions-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Soal</th>
                  <th>Bloom</th>
                  <th>Tipe</th>
                  <th>Durasi</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {activeQuestions.length > 0 ? (
                  activeQuestions.map((item, idx) => (
                    <tr key={item.id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 600 }}>{item.text}</td>
                      <td>
                        <span
                          className="bloom-pill"
                          style={{
                            background: item.bloomBg,
                            color: item.bloomColor,
                          }}
                        >
                          {item.bloom}
                        </span>
                      </td>
                      <td style={{ color: "var(--text-muted)" }}>{item.type}</td>
                      <td style={{ color: "var(--text-muted)" }}>
                        {item.duration}
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <button
                          type="button"
                          className="inline-link-btn"
                          onClick={handleAddQuickQuestion}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="inline-link-btn"
                          onClick={() => handleDeleteQuestion(item.id)}
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      style={{
                        textAlign: "center",
                        color: "var(--text-muted)",
                        padding: 20,
                      }}
                    >
                      Belum ada soal ditampilkan untuk kuis ini. Klik{" "}
                      <strong>+ Tambah soal ke kuis</strong> untuk menambah.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </DashboardLayout>
  );
}