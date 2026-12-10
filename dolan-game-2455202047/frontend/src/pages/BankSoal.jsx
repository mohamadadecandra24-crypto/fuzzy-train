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
  const [quizzes, setQuizzes] = useState(() => {
    try {
      const saved = localStorage.getItem("dolan_quizzes_v1");
      if (!saved) return initialQuizzes;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed)
        ? parsed.map((q) => ({
            ...q,
            count: q.count ?? q.total ?? 0,
            bloom: q.bloom || { low: 0, mid: 0, hots: 0 },
          }))
        : initialQuizzes;
    } catch {
      return initialQuizzes;
    }
  });
  const [questions, setQuestions] = useState(() => {
    try {
      const saved = localStorage.getItem("dolan_questions_v1");
      return saved ? JSON.parse(saved) : initialQuestions;
    } catch {
      return initialQuestions;
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("Semua");
  const [selectedQuizId, setSelectedQuizId] = useState("b3");
  const [showNewQuizForm, setShowNewQuizForm] = useState(false);
  const [newQuizTitle, setNewQuizTitle] = useState("");
  const [newQuizSubject, setNewQuizSubject] = useState("Matematika");
  const [newQuizGrade, setNewQuizGrade] = useState("XI");
  const [newQuizDesc, setNewQuizDesc] = useState("");
  const [editingQuizId, setEditingQuizId] = useState(null);
  const [editingQuiz, setEditingQuiz] = useState(null);

  const saveQuizzes = (next) => {
    setQuizzes(next);
    localStorage.setItem("dolan_quizzes_v1", JSON.stringify(next));
  };

  const saveQuestions = (next) => {
    setQuestions(next);
    localStorage.setItem("dolan_questions_v1", JSON.stringify(next));
  };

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
    saveQuizzes(next);
    if (selectedQuizId === id && next[0]) {
      setSelectedQuizId(next[0].id);
    }
  };

  const handleDeleteQuestion = (id) => {
    saveQuestions(questions.filter((item) => item.id !== id));
  };

  const handleSaveNewQuiz = (e) => {
    e.preventDefault();
    if (!newQuizTitle.trim()) return;
    const newId = `custom-${Date.now()}`;
    const created = {
      id: newId,
      code: newQuizSubject.slice(0, 3).toUpperCase(),
      badgeBg: "#dbeafe",
      badgeColor: "#1d4ed8",
      title: newQuizTitle.trim(),
      subject: newQuizSubject,
      grade: `Kelas ${newQuizGrade}`,
      count: 0,
      status: "Draf",
      bloom: { low: 0, mid: 0, hots: 0 },
    };
    saveQuizzes([created, ...quizzes]);
    setSelectedQuizId(newId);
    setNewQuizTitle("");
    setNewQuizDesc("");
    setShowNewQuizForm(false);
  };

  const startEditQuiz = (quiz) => {
    setEditingQuizId(quiz.id);
    setEditingQuiz({
      title: quiz.title,
      subject: quiz.subject,
      grade: quiz.grade,
      status: quiz.status,
    });
  };

  const saveEditedQuiz = (e) => {
    e.preventDefault();
    if (!editingQuiz?.title.trim()) return;
    const updated = quizzes.map((quiz) =>
      quiz.id === editingQuizId
        ? {
            ...quiz,
            title: editingQuiz.title.trim(),
            subject: editingQuiz.subject,
            grade: editingQuiz.grade,
            status: editingQuiz.status,
          }
        : quiz
    );
    saveQuizzes(updated);
    setEditingQuizId(null);
    setEditingQuiz(null);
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
            onClick={() => setShowNewQuizForm((v) => !v)}
          >
            + Kuis baru
          </button>
        </div>
      </div>

      {showNewQuizForm && (
        <form
          onSubmit={handleSaveNewQuiz}
          className="card"
          style={{ border: "1.5px solid #93c5fd", marginBottom: 18 }}
        >
          <h2 className="section-title" style={{ marginBottom: 14 }}>Kuis baru</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
              <span>Nama kuis</span>
              <input
                type="text"
                required
                placeholder="Contoh: Bab 4 · Limit fungsi"
                value={newQuizTitle}
                onChange={(e) => setNewQuizTitle(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
              />
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
              <span>Mapel</span>
              <select
                value={newQuizSubject}
                onChange={(e) => setNewQuizSubject(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
              >
                <option>Matematika</option>
                <option>Biologi</option>
                <option>Sejarah</option>
              </select>
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
              <span>Kelas sasaran</span>
              <select
                value={newQuizGrade}
                onChange={(e) => setNewQuizGrade(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
              >
                <option>X</option>
                <option>XI</option>
                <option>XII</option>
              </select>
            </label>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
              <span>Deskripsi singkat</span>
              <input
                type="text"
                placeholder="Tujuan pembelajaran bab ini"
                value={newQuizDesc}
                onChange={(e) => setNewQuizDesc(e.target.value)}
                style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
              />
            </label>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 16 }}>
            <button
              type="button"
              className="btn-secondary-light"
              onClick={() => setShowNewQuizForm(false)}
            >
              Batal
            </button>
            <button type="submit" className="btn-primary">
              Simpan kuis
            </button>
          </div>
        </form>
      )}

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
          if (editingQuizId === quiz.id) {
            return (
              <form
                key={quiz.id}
                className="quiz-card selected"
                onSubmit={saveEditedQuiz}
                onClick={(e) => e.stopPropagation()}
              >
                <h2 className="quiz-title" style={{ marginBottom: 12 }}>Edit kuis</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input
                    type="text"
                    required
                    value={editingQuiz?.title || ""}
                    onChange={(e) => setEditingQuiz((prev) => ({ ...prev, title: e.target.value }))}
                    aria-label="Nama kuis"
                    style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                  />
                  <select
                    value={editingQuiz?.subject || "Matematika"}
                    onChange={(e) => setEditingQuiz((prev) => ({ ...prev, subject: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                  >
                    <option>Matematika</option>
                    <option>Biologi</option>
                    <option>Sejarah</option>
                  </select>
                  <select
                    value={editingQuiz?.grade || "Kelas X"}
                    onChange={(e) => setEditingQuiz((prev) => ({ ...prev, grade: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                  >
                    <option>Kelas X</option>
                    <option>Kelas XI</option>
                    <option>Kelas XII</option>
                  </select>
                  <select
                    value={editingQuiz?.status || "Draf"}
                    onChange={(e) => setEditingQuiz((prev) => ({ ...prev, status: e.target.value }))}
                    style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                  >
                    <option>Draf</option>
                    <option>Siap</option>
                  </select>
                  <div className="header-actions" style={{ justifyContent: "flex-end" }}>
                    <button type="button" className="btn-secondary-light" onClick={() => { setEditingQuizId(null); setEditingQuiz(null); }}>
                      Batal
                    </button>
                    <button type="submit" className="btn-primary">Simpan</button>
                  </div>
                </div>
              </form>
            );
          }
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
                    startEditQuiz(quiz);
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
                          onClick={() => navigate(`/soal/${item.id}/edit`)}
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