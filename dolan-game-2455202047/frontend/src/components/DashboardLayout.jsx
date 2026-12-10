import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";

const defaultProfile = {
  name: "[Nama Guru]",
  email: "guru@sekolah.sch.id",
  subject: "Matematika",
  school: "SMA [Nama Sekolah]",
  photo: "",
};

function readProfile() {
  try {
    const saved = JSON.parse(localStorage.getItem("dolan_settings_v1") || "{}");
    return { ...defaultProfile, ...saved.profile };
  } catch {
    return defaultProfile;
  }
}

function getInitials(name) {
  return String(name || "")
    .split(/\s+/)
    .map((part) => part.replace(/[^a-z0-9]/gi, ""))
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

const navItems = [
  { label: "Beranda", to: "/", icon: "⌂" },
  { label: "Bank soal", to: "/bank-soal", icon: "☰" },
  { label: "Sesi game", to: "/dolan", icon: "◈" },
  { label: "Smartboard", to: "/smartboard", icon: "▣" },
  { label: "Kelas & siswa", to: "/kelas", icon: "◎" },
  { label: "Laporan", to: "/laporan", icon: "▮" },
  { label: "Pengaturan", to: "/pengaturan", icon: "⚙" },
];

export default function DashboardLayout({ children, rightPanel }) {
  const [profile, setProfile] = useState(readProfile);

  useEffect(() => {
    const updateProfile = (event) => {
      setProfile(event.detail || readProfile());
    };
    window.addEventListener("dolan-profile-updated", updateProfile);
    return () => window.removeEventListener("dolan-profile-updated", updateProfile);
  }, []);

  const initials = getInitials(profile.name);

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
          <div className="teacher-avatar">
            {profile.photo ? <img src={profile.photo} alt="" /> : initials}
          </div>
          <div className="teacher-name">{profile.name}</div>
          <div className="teacher-sub">
            {profile.subject} · {profile.school}
          </div>
        </div>
      </aside>

      <main className="main-column">{children}</main>

      {rightPanel && <aside className="right-column">{rightPanel}</aside>}
    </div>
  );
}