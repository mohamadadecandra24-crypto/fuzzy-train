import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const defaultQuizzes = [
  { id: "b3", title: "Bab 3 · Barisan dan deret", subject: "Matematika", grade: "Kelas XI" },
  { id: "b2", title: "Bab 2 · Fungsi", subject: "Matematika", grade: "Kelas X" },
  { id: "b1", title: "Bab 1 · Eksponen dan logaritma", subject: "Matematika", grade: "Kelas X" },
  { id: "bio", title: "Sistem gerak manusia", subject: "Biologi", grade: "Kelas XI" },
  { id: "sej", title: "Pergerakan nasional", subject: "Sejarah", grade: "Kelas XI" },
];

export default function FormSoal() {
  const navigate = useNavigate();

  const quizzes = useMemo(() => {
    try {
      const saved = localStorage.getItem("dolan_quizzes_v1");
      if (!saved) return defaultQuizzes;
      const parsed = JSON.parse(saved);
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultQuizzes;
    } catch {
      return defaultQuizzes;
    }
  }, []);

  const mapelList = useMemo(
    () => Array.from(new Set(quizzes.map((q) => q.subject))),
    [quizzes]
  );

  const [mapel, setMapel] = useState(mapelList[0] || "Matematika");

  const babOptions = useMemo(
    () => quizzes.filter((q) => q.subject === mapel),
    [quizzes, mapel]
  );

  const [selectedQuizId, setSelectedQuizId] = useState(
    () => babOptions[0]?.id || ""
  );

  const activeQuizId = babOptions.some((q) => q.id === selectedQuizId)
    ? selectedQuizId
    : babOptions[0]?.id || "";

  const [tipe, setTipe] = useState("Pilihan ganda");
  const [bloom, setBloom] = useState("C3 · Menerapkan");
  const [kesulitan, setKesulitan] = useState("Sedang");
  const [durasi, setDurasi] = useState(30);
  const [teks, setTeks] = useState("Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?");
  const [kunci, setKunci] = useState("B");
  const [opsi, setOpsi] = useState({ A: "100", B: "110", C: "120", D: "90" });
  const [pembahasan, setPembahasan] = useState("S10 = 10/2 x (2 x 2 + 9 x 2) = 5 x 22 = 110");

  function handleMapelChange(nextMapel) {
    setMapel(nextMapel);
    const firstMatch = quizzes.find((q) => q.subject === nextMapel);
    setSelectedQuizId(firstMatch ? firstMatch.id : "");
  }

  function handleSubmit(e) {
    e.preventDefault();
    const bloomCode = bloom.split("·")[0].trim();
    try {
      const saved = localStorage.getItem("dolan_questions_v1");
      const current = saved ? JSON.parse(saved) : [];
      const newQuestion = {
        id: Date.now(),
        quizId: activeQuizId,
        text: teks,
        bloom: bloomCode,
        type: tipe,
        duration: `${durasi} dtk`,
      };
      localStorage.setItem("dolan_questions_v1", JSON.stringify([...current, newQuestion]));
    } catch {
      // ignore storage errors
    }
    navigate("/bank-soal");
  }

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 820 }}>
        <Link to="/bank-soal" className="link-action" style={{ display: "inline-block", marginBottom: 12 }}>
          ← Kembali ke bank soal
        </Link>

        <div className="page-top-bar" style={{ marginBottom: 20 }}>
          <h1 className="page-main-title">Tambah soal</h1>
          <span className="btn-secondary-light" style={{ opacity: 0.7 }}>
            Generator AI · semester depan
          </span>
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 14 }}>Identitas soal</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Mapel</span>
                <select
                  value={mapel}
                  onChange={(e) => handleMapelChange(e.target.value)}
                  style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                >
                  {mapelList.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Bab</span>
                <select
                  value={activeQuizId}
                  onChange={(e) => setSelectedQuizId(e.target.value)}
                  style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                >
                  {babOptions.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.title} ({q.grade})
                    </option>
                  ))}
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Tipe soal</span>
                <select value={tipe} onChange={(e) => setTipe(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                  <option>Pilihan ganda</option>
                  <option>Benar/salah</option>
                  <option>Isian singkat</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Level Bloom</span>
                <select value={bloom} onChange={(e) => setBloom(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                  <option>C1 · Mengingat</option>
                  <option>C2 · Memahami</option>
                  <option>C3 · Menerapkan</option>
                  <option>C4 · Menganalisis</option>
                  <option>C5 · Mengevaluasi</option>
                  <option>C6 · Mencipta</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Kesulitan</span>
                <select value={kesulitan} onChange={(e) => setKesulitan(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                  <option>Mudah</option>
                  <option>Sedang</option>
                  <option>Sulit</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Durasi (detik)</span>
                <input type="number" value={durasi} onChange={(e) => setDurasi(Number(e.target.value))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }} />
              </label>
            </div>
          </section>

          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 14 }}>Isi soal</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Teks soal</span>
                <textarea rows={3} value={teks} onChange={(e) => setTeks(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--border-light)", fontFamily: "inherit" }} />
              </label>

              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ fontSize: 13 }}>Opsi jawaban — pilih satu sebagai kunci</span>
                {["A", "B", "C", "D"].map((huruf) => (
                  <div key={huruf} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <input type="radio" name="kunci" checked={kunci === huruf} onChange={() => setKunci(huruf)} />
                    <span style={{ width: 28, height: 28, borderRadius: 6, background: "#eef2ff", color: "#4f46e5", fontWeight: 700, display: "grid", placeItems: "center", fontSize: 13 }}>
                      {huruf}
                    </span>
                    <input
                      type="text"
                      value={opsi[huruf]}
                      onChange={(e) => setOpsi({ ...opsi, [huruf]: e.target.value })}
                      style={{ flex: 1, padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}
                    />
                  </div>
                ))}
              </div>

              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Pembahasan (tampil setelah jawaban dibuka)</span>
                <textarea rows={2} value={pembahasan} onChange={(e) => setPembahasan(e.target.value)} style={{ padding: 10, borderRadius: 8, border: "1px solid var(--border-light)", fontFamily: "inherit" }} />
              </label>
            </div>
          </section>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
            <Link to="/bank-soal" className="btn-secondary-light">Batal</Link>
            <button type="submit" style={{ background: "#4f46e5", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontWeight: 700, cursor: "pointer" }}>
              Simpan soal
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
}
