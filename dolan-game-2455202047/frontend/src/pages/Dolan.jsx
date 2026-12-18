//--------sesi game---------//
import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";

const initialSessions = [
  {
    id: 1,
    nama: "Pemanasan Bab 3",
    sub: "Bab 3 · Barisan dan deret · mode Latihan",
    template: "Speed Clash",
    kelas: "XI IPA 2",
    jadwal: "Hari ini, 07.30",
    status: "Berlangsung",
    aksi: "Buka di smartboard",
    aksiStyle: { background: "#059669", color: "#fff" },
  },
  {
    id: 2,
    nama: "Turnamen fungsi",
    sub: "Bab 2 · Fungsi · mode Arena",
    template: "Rebut Sawah",
    kelas: "X IPA 1",
    jadwal: "Kamis 3 Des, 09.00",
    status: "Terjadwal",
    aksi: "Mulai sekarang",
    aksiStyle: { background: "#eef2ff", color: "#4f46e5" },
  },
  {
    id: 3,
    nama: "Remedial Bab 3",
    sub: "Bab 3 · Barisan dan deret · mode Latihan",
    template: "Speed Clash",
    kelas: "XI IPA 2",
    jadwal: "Jumat 4 Des, 10.15",
    status: "Terjadwal",
    aksi: "Mulai sekarang",
    aksiStyle: { background: "#eef2ff", color: "#4f46e5" },
  },
  {
    id: 4,
    nama: "Kuis gerak manusia",
    sub: "Sistem gerak manusia · mode Latihan",
    template: "Speed Clash",
    kelas: "XI IPA 1",
    jadwal: "Senin 30 Nov, 08.00",
    status: "Selesai",
    aksi: "Lihat laporan",
    aksiStyle: { background: "#eef2ff", color: "#4f46e5" },
  },
  {
    id: 5,
    nama: "Rebut Sawah eksponen",
    sub: "Bab 1 · Eksponen dan logaritma · mode Arena",
    template: "Rebut Sawah",
    kelas: "X IPA 1",
    jadwal: "Belum dijadwalkan",
    status: "Draf",
    aksi: "Lanjutkan",
    aksiStyle: { background: "#eef2ff", color: "#4f46e5" },
  },
];

export default function DolanGame() {
  const [sessions, setSessions] = useState(initialSessions);
  const [filter, setFilter] = useState("Semua");

  const filtered =
    filter === "Semua"
      ? sessions
      : sessions.filter((s) => s.status === filter);

  const count = (st) => sessions.filter((s) => s.status === st).length;

  return (
    <DashboardLayout>
      <div className="page-top-bar">
        <div>
          <h1 className="page-main-title">Sesi game</h1>
          <p className="page-subtitle">
            Sesi = kuis + template game + kelas + jadwal. Buka sesi di smartboard saat pelajaran dimulai.
          </p>
        </div>
        <Link
          to="/sesi/baru"
          style={{
            background: "#2563eb",
            color: "#fff",
            padding: "10px 18px",
            borderRadius: 10,
            fontWeight: 700,
            fontSize: 14,
          }}
        >
          + Buat sesi
        </Link>
      </div>

      <div className="stat-grid">
        <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-badge" style={{ background: "#d1fae5", color: "#059669", fontWeight: 800 }}>
            {count("Berlangsung")}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>Berlangsung</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Sedang dimainkan</div>
          </div>
        </div>
        <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-badge" style={{ background: "#e0e7ff", color: "#4f46e5", fontWeight: 800 }}>
            {count("Terjadwal")}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>Terjadwal</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Minggu ini</div>
          </div>
        </div>
        <div className="stat-card" style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-badge" style={{ background: "#ffedd5", color: "#ea580c", fontWeight: 800 }}>
            {count("Draf")}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>Draf</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Belum lengkap</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {["Semua", "Berlangsung", "Terjadwal", "Selesai", "Draf"].map((tab) => {
          const active = filter === tab;
          const total = tab === "Semua" ? sessions.length : count(tab);
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              style={{
                padding: "8px 14px",
                borderRadius: 99,
                border: active ? "none" : "1px solid var(--border-light)",
                background: active ? "#0f172a" : "var(--bg-surface)",
                color: active ? "#fff" : "var(--text-main)",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              {tab} ({total})
            </button>
          );
        })}
      </div>

      <section className="card" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
          <thead>
            <tr style={{ textAlign: "left", color: "var(--text-muted)", borderBottom: "1px solid var(--border-light)" }}>
              <th style={{ padding: "10px 8px" }}>Sesi</th>
              <th style={{ padding: "10px 8px" }}>Template</th>
              <th style={{ padding: "10px 8px" }}>Kelas</th>
              <th style={{ padding: "10px 8px" }}>Jadwal</th>
              <th style={{ padding: "10px 8px" }}>Status</th>
              <th style={{ padding: "10px 8px" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((s) => (
              <tr key={s.id} style={{ borderBottom: "1px solid var(--border-light)" }}>
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ fontWeight: 700 }}>{s.nama}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{s.sub}</div>
                </td>
                <td style={{ padding: "12px 8px" }}>
                  <span style={{ padding: "4px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600, background: s.template === "Speed Clash" ? "#ffedd5" : "#dcfce7", color: s.template === "Speed Clash" ? "#c2410c" : "#15803d" }}>
                    {s.template}
                  </span>
                </td>
                <td style={{ padding: "12px 8px" }}>{s.kelas}</td>
                <td style={{ padding: "12px 8px" }}>{s.jadwal}</td>
                <td style={{ padding: "12px 8px" }}>
                  <span style={{ padding: "4px 10px", borderRadius: 99, fontSize: 12, fontWeight: 600, background: "#f1f5f9", color: "#334155" }}>
                    {s.status}
                  </span>
                </td>
                <td style={{ padding: "12px 8px" }}>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      style={{ ...s.aksiStyle, border: "none", borderRadius: 8, padding: "6px 10px", fontWeight: 600, fontSize: 12, cursor: "pointer" }}
                    >
                      {s.aksi}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSessions(sessions.filter((item) => item.id !== s.id))}
                      style={{ background: "#fff1f2", color: "#e11d48", border: "none", borderRadius: 8, padding: "6px 10px", fontWeight: 600, fontSize: 12, cursor: "pointer" }}
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </DashboardLayout>
  );
}
