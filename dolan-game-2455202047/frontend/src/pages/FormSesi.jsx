import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

export default function FormSesi() {
  const navigate = useNavigate();
  const [kelas, setKelas] = useState("XI IPA 2");
  const [bab, setBab] = useState("Bab 3 · Barisan dan deret");
  const [jumlahSoal, setJumlahSoal] = useState(10);
  const [jadwal, setJadwal] = useState(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  });
  const [template, setTemplate] = useState("Speed Clash");
  const [mode, setMode] = useState("Latihan");

  return (
    <DashboardLayout>
      <div style={{ maxWidth: 880 }}>
        <Link to="/bank-soal" className="link-action" style={{ display: "inline-block", marginBottom: 12 }}>
          ← Kembali ke bank soal
        </Link>

        <h1 className="page-main-title" style={{ marginBottom: 20 }}>Buat sesi game</h1>

        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 14 }}>1 · Pilih materi</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 14 }}>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Kelas</span>
                <select value={kelas} onChange={(e) => setKelas(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                  <option>XI IPA 2</option>
                  <option>XI IPA 1</option>
                  <option>X IPA 1</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Bab</span>
                <select value={bab} onChange={(e) => setBab(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }}>
                  <option>Bab 3 · Barisan dan deret</option>
                  <option>Bab 2 · Fungsi</option>
                  <option>Bab 1 · Eksponen dan logaritma</option>
                </select>
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Jumlah soal</span>
                <input type="number" value={jumlahSoal} onChange={(e) => setJumlahSoal(Number(e.target.value))} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }} />
              </label>
              <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 13 }}>
                <span>Jadwal mulai (tanggal & jam)</span>
                <input type="datetime-local" value={jadwal} onChange={(e) => setJadwal(e.target.value)} style={{ padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border-light)" }} />
              </label>
            </div>
          </section>

          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 14 }}>2 · Pilih template game</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {[
                { nama: "Speed Clash", tag: "MVP", desc: "Tercepat menjawab benar dapat poin terbanyak. Buzzer di HP siswa.", meta: "C1–C2 · individu" },
                { nama: "Territory Grid", tag: "Bonus", desc: "Tim merebut petak papan di smartboard. Petak sulit bernilai lebih tinggi.", meta: "C2–C3 · tim" },
                { nama: "Coin Wager", tag: "Semester depan", desc: "Siswa mempertaruhkan koin sesuai keyakinan sebelum jawaban dibuka.", meta: "C4–C5 · metakognisi", disabled: true },
              ].map((t) => (
                <button
                  type="button"
                  key={t.nama}
                  disabled={t.disabled}
                  onClick={() => setTemplate(t.nama)}
                  style={{
                    textAlign: "left",
                    padding: 16,
                    borderRadius: 12,
                    border: template === t.nama ? "2px solid #4f46e5" : "1px solid var(--border-light)",
                    background: "var(--bg-surface)",
                    opacity: t.disabled ? 0.6 : 1,
                    cursor: t.disabled ? "not-allowed" : "pointer",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                    <strong>{t.nama}</strong>
                    <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 99, background: "#fff7ed", color: "#c2410c", fontWeight: 600 }}>{t.tag}</span>
                  </div>
                  <p style={{ margin: "0 0 8px", fontSize: 12.5, color: "var(--text-muted)" }}>{t.desc}</p>
                  <span style={{ fontSize: 12, color: "#4f46e5", fontWeight: 600 }}>{t.meta}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="card">
            <h2 className="section-title" style={{ marginBottom: 14 }}>3 · Mode permainan</h2>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {[
                { id: "Latihan", label: "Latihan · semua siswa main sampai akhir" },
                { id: "Arena", label: "Arena · eliminasi + revival" },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setMode(m.id)}
                  style={{
                    padding: "10px 16px",
                    borderRadius: 10,
                    border: mode === m.id ? "none" : "1px solid var(--border-light)",
                    background: mode === m.id ? "#4f46e5" : "var(--bg-surface)",
                    color: mode === m.id ? "#fff" : "var(--text-main)",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </section>

          <div style={{ background: "#0f172a", color: "#fff", borderRadius: 14, padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600 }}>
              Siap: {template} · mode {mode} · {jumlahSoal} soal {bab.split("·")[0].trim()}
            </span>
            <button
              type="button"
              onClick={() => {
                const kodeRoom = String(Math.floor(100000 + Math.random() * 900000));
                try {
                  const saved = localStorage.getItem("dolan_sessions_v1");
                  const current = saved ? JSON.parse(saved) : [];
                  const newSession = {
                    id: Date.now(),
                    nama: `${template} · ${bab.split("·")[0].trim()}`,
                    sub: `${bab} · mode ${mode}`,
                    template,
                    kelas,
                    jadwal: jadwal || new Date().toISOString(),
                    status: "Berlangsung",
                    kodeRoom,
                    jumlahSoal,
                  };
                  localStorage.setItem(
                    "dolan_sessions_v1",
                    JSON.stringify([newSession, ...current])
                  );
                } catch {
                  // ignore storage errors
                }
                navigate("/smartboard");
              }}
              style={{ background: "#ea580c", color: "#fff", border: "none", borderRadius: 10, padding: "10px 18px", fontWeight: 700, cursor: "pointer" }}
            >
              Tampilkan di smartboard
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
