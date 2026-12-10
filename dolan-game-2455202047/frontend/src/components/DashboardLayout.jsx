import { NavLink } from "react-router-dom";

const navItems = [
  { label: "Beranda", to: "/", icon: "⌂" },
  { label: "Bank soal", to: "/bank-soal", icon: "☰" },
  { label: "Sesi game", to: "/dolan", icon: "◈" },
  { label: "Kelas & siswa", to: "/kelas", icon: "◎" },
  { label: "Laporan", to: "/laporan", icon: "▮" },
  { label: "Pengaturan", to: "/pengaturan", icon: "⚙" },
];

export default function DashboardLayout({ children, rightPanel }) {
  return (
    <div className={`dolan-shell ${rightPanel ? "" : "no-right-column"}`}>
      <aside className="sidebar">
        <div>
          <div className="brand-box">
            <div className="brand-logo" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </div>
            <span className="brand-title">DOLAN</span>
          </div>

          <nav className="nav-list" aria-label="Menu utama">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="teacher-card">
          <div className="teacher-avatar">RZ</div>
          <div className="teacher-name">[Nama Guru]</div>
          <div className="teacher-sub">
            Matematika · SMA
            <br />
            [Nama]
          </div>
        </div>
      </aside>

      <main className="main-column">{children}</main>

      {rightPanel && <aside className="right-column">{rightPanel}</aside>}
    </div>
  );
}