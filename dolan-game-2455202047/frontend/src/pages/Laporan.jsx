import { useState } from "react";
import DashboardLayout from "../components/DashboardLayout";

const bloomData = [
  { level: "C1", value: 88, color: "#2563eb" },
  { level: "C2", value: 79, color: "#2563eb" },
  { level: "C3", value: 64, color: "#2563eb" },
  { level: "C4", value: 48, color: "#f97316" },
  { level: "C5", value: 35, color: "#f97316" },
];

const weakStudents = [
  { initials: "BP", name: "Bagas Pratama", detail: "Akuras C3 rendah, sering menjawab di 2 detik pertama", score: 48 },
  { initials: "IP", name: "Intan Permata", detail: "Tidak tes 2 soal terakhir", score: "-" },
  { initials: "FR", name: "Fajar Ramadhan", detail: "Skor turun 5 poin dalam 2 minggu", score: 55 },
  { initials: "RM", name: "Rizky Maulana", detail: "Benar di C3-C2, hampir selalu salah di C4", score: 58 },
];

const difficultQuestions = [
  { text: "Tabungan naik Rp5.000 per minggu dari Rp20.000. Kapan mencapai Rp100.000?", bloom: "C4", correct: "31%", effort: "Jawaban 20 minggu (luper nilai \u201cawal\u201d)" },
  { text: "Model mana yang sesuai untuk pertumbuhan bakteri?", bloom: "C5", correct: "35%", effort: "Aritmetika" },
  { text: "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?", bloom: "C2", correct: "52%", effort: "100 (lupa suku pertama)" },
];

export default function Laporan() {
  const [kelas, setKelas] = useState("XI IPA 2");
  const [periode, setPeriode] = useState("Semester 1");
  const [bulan, setBulan] = useState("November 2026");

  const exportExcel = () => {
    const rows = [
      ["Laporan DOLAN", kelas, periode, bulan],
      ["Statistik", "Nilai"],
      ["Sesi dimainkan", "12"],
      ["Rata-rata skor", "71"],
      ["Tuntas", "94%"],
      ["Alurasi level HOTS", "44%"],
      [],
      ["Siswa perlu perhatian", "Skor"],
      ...weakStudents.map((student) => [student.name, student.score]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `laporan-dolan-${kelas.replaceAll(" ", "-").toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="report-page">
        <div className="page-top-bar report-header">
          <div>
            <h1 className="page-main-title">Laporan</h1>
            <p className="page-subtitle">Capaian kelas per level Bloom, dan semua soal yang perlu dibahas.</p>
          </div>
          <div className="header-actions">
            <button type="button" className="btn-secondary-light" onClick={exportExcel}>Ekspor Excel</button>
            <button type="button" className="btn-primary" onClick={() => window.print()}>Ekspor PDF</button>
          </div>
        </div>

        <div className="report-filter card">
          <label>
            <span>Kelas</span>
            <select value={kelas} onChange={(event) => setKelas(event.target.value)}>
              <option>XI IPA 2</option>
              <option>XI IPA 1</option>
              <option>X IPA 1</option>
            </select>
          </label>
          <label>
            <span>Kelas</span>
            <select value={periode} onChange={(event) => setPeriode(event.target.value)}>
              <option>Semester 1</option>
              <option>Semester 2</option>
              <option>Semua periode</option>
            </select>
          </label>
          <label>
            <span>Bulan</span>
            <select value={bulan} onChange={(event) => setBulan(event.target.value)}>
              <option>November 2026</option>
              <option>Desember 2026</option>
              <option>Oktober 2026</option>
            </select>
          </label>
        </div>

        <div className="report-kpi-grid">
          <div className="card report-kpi">
            <strong>12</strong>
            <span>Sesi dimainkan</span>
            <small>+4 sesi per minggu</small>
          </div>
          <div className="card report-kpi">
            <strong>71</strong>
            <span>Rata-rata skor</span>
            <small>+6 dari Oktober</small>
          </div>
          <div className="card report-kpi">
            <strong>94%</strong>
            <span>Tuntas</span>
            <small>30 dari 32 siswa aktif</small>
          </div>
          <div className="card report-kpi">
            <strong>44%</strong>
            <span>Akuras level HOTS</span>
            <small>Ditargetkan target 60%</small>
          </div>
        </div>

        <div className="report-main-grid">
          <section className="card report-chart-card">
            <h2 className="section-title">Akuras turun tajam mulait level C4</h2>
            <p className="page-subtitle">
              Persentase jawaban benar per level Bloom, {kelas}, {bulan}
            </p>
            <div className="bloom-chart" role="img" aria-label="Diagram akurasi level Bloom">
              {bloomData.map((item) => (
                <div className="bloom-bar-column" key={item.level}>
                  <div className="bloom-bar-value">{item.value}%</div>
                  <div className="bloom-bar-track">
                    <div
                      className="bloom-bar"
                      style={{ height: `${item.value}%`, background: item.color }}
                    />
                  </div>
                  <span>{item.level}</span>
                </div>
              ))}
            </div>
            <p className="report-chart-note">
              Soal level C4-C5 sulit untuk siswa. Beri soal latihan serupa secara bertahap.
            </p>
          </section>

          <section className="card report-attention-card">
            <h2 className="section-title">Siswa perlu perhatian</h2>
            <div className="attention-list">
              {weakStudents.map((student) => (
                <div className="attention-row" key={student.initials}>
                  <div className="attention-avatar">{student.initials}</div>
                  <div className="attention-info">
                    <strong>{student.name}</strong>
                    <span>{student.detail}</span>
                  </div>
                  <b>{student.score}</b>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="card difficult-section">
          <h2 className="section-title">Soal paling sulit</h2>
          <div className="table-wrap">
            <table className="difficult-table">
              <thead>
                <tr>
                  <th>Soal</th>
                  <th>Bloom</th>
                  <th>Benar</th>
                  <th>Kesalahan terbanyak</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {difficultQuestions.map((question) => (
                  <tr key={question.text}>
                    <td>{question.text}</td>
                    <td><span className="bloom-pill report-bloom">{question.bloom}</span></td>
                    <td>{question.correct}</td>
                    <td>{question.effort}</td>
                    <td><button type="button" className="inline-link-btn">Tinjau soal</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}
