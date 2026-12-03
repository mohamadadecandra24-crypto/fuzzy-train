import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const latestQuestions = [
  {
    id: 1,
    code: "C2",
    badgeBg: "#fffbeb",
    badgeColor: "#d97706",
    title: "Suku ke-5 barisan aritmetika 3, 7, 11, ... adalah?",
    type: "Pilihan ganda",
    duration: "20 dtk",
  },
  {
    id: 2,
    code: "C3",
    badgeBg: "#ecfdf5",
    badgeColor: "#059669",
    title: "Jumlah 10 suku pertama deret 2 + 4 + 6 + ... adalah?",
    type: "Pilihan ganda",
    duration: "30 dtk",
  },
  {
    id: 3,
    code: "C4",
    badgeBg: "#eef2ff",
    badgeColor: "#4f46e5",
    title: "Tabungan naik Rp5.000 per minggu dari Rp20.000. ...",
    type: "Isian singkat",
    duration: "45 dtk",
  },
];

export default function Home() {
  const navigate = useNavigate();
  const [importCanceled, setImportCanceled] = useState(false);
  const [acceptedInvites, setAcceptedInvites] = useState({});

  const toggleInvite = (id) => {
    setAcceptedInvites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const rightPanel = (
    <>
      <section className="card">
        <div className="section-header">
          <h2 className="section-title">Notifikasi</h2>
          <span className="link-action">→</span>
        </div>

        <div className="side-item">
          <div
            className="icon-badge"
            style={{ background: "#ecfdf5", color: "#10b981" }}
          >
            ✓
          </div>
          <div>
            <p className="side-item-title">Sesi selesai</p>
            <p className="side-item-sub">Speed Clash · XI IPA 2</p>
          </div>
        </div>

        <div className="side-item">
          <div
            className="icon-badge"
            style={{ background: "#fffbeb", color: "#f59e0b" }}
          >
            !
          </div>
          <div>
            <p className="side-item-title">6 soal perlu review</p>
            <p className="side-item-sub">Hasil impor CSV Bab 3</p>
          </div>
        </div>

        <div className="side-item">
          <div
            className="icon-badge"
            style={{ background: "#eef2ff", color: "#4f46e5" }}
          >
            ▣
          </div>
          <div>
            <p className="side-item-title">Smartboard terhubung</p>
            <p className="side-item-sub">Ruang XI IPA 2</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-header">
          <h2 className="section-title">Tips hari ini</h2>
          <span className="link-action">→</span>
        </div>

        <div className="side-item">
          <div
            className="icon-badge"
            style={{ background: "#fef3c7", color: "#d97706" }}
          >
            ▶
          </div>
          <div>
            <p className="side-item-title">Campur level Bloom</p>
            <p className="side-item-sub">
              Sisipkan 1 soal C4 tiap 3 soal C1–C2 supaya siswa tidak hanya adu
              cepat.
            </p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-header">
          <h2 className="section-title">Ajakan berbagi soal</h2>
          <span className="link-action">→</span>
        </div>

        <div className="side-item">
          <div
            className="icon-badge"
            style={{ background: "#f9a8d4", color: "#831843" }}
          >
            GM
          </div>
          <div>
            <p className="side-item-title">[Guru Matematika]</p>
            <p className="side-item-sub">Membagikan 30 soal Bab 2 Fungsi</p>
            <button
              type="button"
              className="btn-blue-sm"
              onClick={() => toggleInvite("gm")}
            >
              {acceptedInvites.gm ? "Diterima ✓" : "Terima"}
            </button>
          </div>
        </div>

        <div className="side-item">
          <div
            className="icon-badge"
            style={{ background: "#6ee7b7", color: "#065f46" }}
          >
            GF
          </div>
          <div>
            <p className="side-item-title">[Guru Fisika]</p>
            <p className="side-item-sub">
              Mengajak menyusun soal lintas mapel
            </p>
            <button
              type="button"
              className="btn-blue-sm"
              onClick={() => toggleInvite("gf")}
            >
              {acceptedInvites.gf ? "Diterima ✓" : "Terima"}
            </button>
          </div>
        </div>
      </section>
    </>
  );

  return (
    <DashboardLayout rightPanel={rightPanel}>
      {/* Hero Card */}
      <section className="card hero-card">
        <h1 className="hero-title">Ubah bab jadi arena kelas</h1>
        <button
          type="button"
          className="btn-primary"
          onClick={() => navigate("/dolan")}
        >
          <span>Buat sesi game</span>
          <span aria-hidden="true">→</span>
        </button>

        <div className="hero-grid-visual" aria-hidden="true">
          <div className="tile-box tile-a">A</div>
          <div className="tile-box tile-lavender" />
          <div className="tile-box" />
          <div className="tile-box tile-b">B</div>

          <div className="tile-box" />
          <div className="tile-box tile-star">★</div>
          <div className="tile-box" />
          <div className="tile-box tile-peach" />

          <div className="tile-box tile-c">C</div>
          <div className="tile-box" />
          <div className="tile-box tile-d" />
          <div className="tile-box tile-d">D</div>
        </div>
      </section>

      {/* Statistik 3 Kartu */}
      <section className="stats-grid" aria-label="Ringkasan soal">
        <div className="stat-card">
          <div
            className="icon-badge"
            style={{ background: "#fef3c7", color: "#d97706" }}
          >
            ≡
          </div>
          <div style={{ flex: 1 }}>
            <p className="stat-title">Total soal</p>
            <p className="stat-desc">Bab 3 · Barisan dan deret</p>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: "80%", background: "#f59e0b" }}
              />
            </div>
            <span className="stat-meta" style={{ color: "#d97706" }}>
              24 soal
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="icon-badge"
            style={{ background: "#d1fae5", color: "#059669" }}
          >
            ✓
          </div>
          <div style={{ flex: 1 }}>
            <p className="stat-title">Sudah direview</p>
            <p className="stat-desc">Siap dipakai di game</p>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: "75%", background: "#10b981" }}
              />
            </div>
            <span className="stat-meta" style={{ color: "#059669" }}>
              18 dari 24
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div
            className="icon-badge"
            style={{ background: "#e0e7ff", color: "#4f46e5" }}
          >
            ☆
          </div>
          <div style={{ flex: 1 }}>
            <p className="stat-title">Soal HOTS</p>
            <p className="stat-desc">Level C4–C6</p>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: "25%", background: "#2563eb" }}
              />
            </div>
            <span className="stat-meta" style={{ color: "#2563eb" }}>
              25%
            </span>
          </div>
        </div>
      </section>

      {/* Mode Game */}
      <section className="card mode-card">
        <div
          className="icon-badge"
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: "#fed7aa",
            color: "#1e293b",
            fontSize: 20,
          }}
        >
          SC
        </div>
        <div>
          <h2 className="mode-title">Speed Clash</h2>
          <p className="mode-desc">
            Adu cepat menjawab benar. Cocok untuk pemanasan.
          </p>
          <button
            type="button"
            className="btn-teal"
            onClick={() => navigate("/dolan?mode=speed-clash")}
          >
            Pakai
          </button>
        </div>
      </section>

      <section className="card mode-card">
        <div
          className="icon-badge"
          style={{
            width: 64,
            height: 64,
            borderRadius: 16,
            background: "#c7d2fe",
            color: "#1e293b",
            fontSize: 20,
          }}
        >
          TG
        </div>
        <div>
          <h2 className="mode-title">Territory Grid</h2>
          <p className="mode-desc">
            Tim merebut petak. Petak sulit bernilai lebih tinggi.
          </p>
          <button
            type="button"
            className="btn-teal"
            onClick={() => navigate("/dolan?mode=territory-grid")}
          >
            Pakai
          </button>
        </div>
      </section>

      {/* Soal Terbaru */}
      <section className="card">
        <div className="section-header">
          <h2 className="section-title">Soal terbaru · Bab 3</h2>
          <Link to="/bank-soal" className="link-action">
            + Tambah soal
          </Link>
        </div>

        {latestQuestions.map((q) => (
          <div key={q.id} className="question-row">
            <div className="question-left">
              <div
                className="icon-badge"
                style={{ background: q.badgeBg, color: q.badgeColor }}
              >
                {q.code}
              </div>
              <div>
                <p className="question-title">{q.title}</p>
                <span className="question-type">{q.type}</span>
              </div>
            </div>

            <div className="question-right">
              <span className="question-time">{q.duration}</span>
              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => navigate(`/bank-soal?edit=${q.id}`)}
              >
                Edit
              </button>
            </div>
          </div>
        ))}
      </section>

      {/* Impor Terakhir */}
      <section className="card">
        <h2 className="section-title">Impor terakhir</h2>

        <div className="import-bar">
          <div
            className="icon-badge"
            style={{ background: "#e0e7ff", color: "#4f46e5", fontSize: 12 }}
          >
            CSV
          </div>

          <div style={{ flex: 1 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 12.5,
                fontWeight: 600,
                marginBottom: 6,
              }}
            >
              <span>bank_soal_bab3_barisan_deret.csv</span>
              <span style={{ color: "#2563eb", fontWeight: 700 }}>
                {importCanceled ? "Dibatalkan" : "65% · 13 dari 20 soal"}
              </span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: importCanceled ? "0%" : "65%",
                  background: "#2563eb",
                }}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn-danger-sm"
            onClick={() => setImportCanceled((prev) => !prev)}
          >
            {importCanceled ? "Ulangi" : "Batal"}
          </button>
        </div>
      </section>
    </DashboardLayout>
  );
}