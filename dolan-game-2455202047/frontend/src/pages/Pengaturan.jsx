import { useEffect, useRef, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";

const defaultSettings = {
  profile: {
    name: "[Nama Guru]",
    email: "guru@sekolah.sch.id",
    subject: "Matematika",
    school: "SMA [Nama Sekolah]",
    photo: "",
  },
  smartboards: [
    { id: "ruang-xi-ipa-2", name: "Smartboard ruang XI IPA 2", detail: "Aktif sekarang · terhubung 07.31", connected: true },
    { id: "laboratorium", name: "Smartboard laboratorium", detail: "Terakhir dipakai Jumat 28 Nov", connected: false },
  ],
  preferences: {
    duration: "30 detik",
    mode: "Latihan (semua main sampai akhir)",
    showDiscussion: true,
    soundEffects: true,
    shuffleAnswers: true,
  },
  security: {
    inactivity: "30 menit tidak aktif",
    sessionReminder: true,
    weeklyEmail: false,
  },
};

function readSettings() {
  try {
    const saved = localStorage.getItem("dolan_settings_v1");
    if (!saved) return defaultSettings;
    const parsed = JSON.parse(saved);
    return {
      ...defaultSettings,
      ...parsed,
      profile: { ...defaultSettings.profile, ...parsed.profile },
    };
  } catch {
    return defaultSettings;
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

export default function Pengaturan() {
  const [settings, setSettings] = useState(readSettings);
  const [profileDraft, setProfileDraft] = useState(settings.profile);
  const [profileMessage, setProfileMessage] = useState("");
  const photoInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("dolan_settings_v1", JSON.stringify(settings));
  }, [settings]);

  const setPreference = (key, value) => {
    setSettings((current) => ({
      ...current,
      preferences: { ...current.preferences, [key]: value },
    }));
  };

  const setSecurity = (key, value) => {
    setSettings((current) => ({
      ...current,
      security: { ...current.security, [key]: value },
    }));
  };

  const saveProfile = (event) => {
    event.preventDefault();
    const updatedSettings = { ...settings, profile: profileDraft };
    try {
      localStorage.setItem("dolan_settings_v1", JSON.stringify(updatedSettings));
      setSettings(updatedSettings);
      setProfileMessage("Profil berhasil disimpan di browser ini.");
      window.dispatchEvent(new CustomEvent("dolan-profile-updated", { detail: profileDraft }));
    } catch {
      setProfileMessage("Profil tidak dapat disimpan. Penyimpanan browser mungkin penuh.");
    }
  };

  const selectProfilePhoto = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setProfileMessage("Pilih foto berformat JPG, PNG, WEBP, atau GIF.");
      return;
    }
    if (file.size > 1024 * 1024) {
      setProfileMessage("Ukuran foto maksimal 1 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        setProfileMessage("Foto tidak dapat dibaca. Coba pilih file lain.");
        return;
      }
      setProfileDraft((draft) => ({ ...draft, photo: reader.result }));
      setProfileMessage("Foto dipilih. Tekan Simpan profil untuk menyimpan perubahan.");
    };
    reader.onerror = () => setProfileMessage("Foto tidak dapat dibaca. Coba pilih file lain.");
    reader.readAsDataURL(file);
  };

  const toggleSmartboard = (id) => {
    setSettings((current) => ({
      ...current,
      smartboards: current.smartboards.map((board) =>
        board.id === id
          ? {
              ...board,
              connected: !board.connected,
              detail: !board.connected
                ? "Aktif sekarang · terhubung baru"
                : "Terakhir diputus · belum terhubung",
            }
          : board
      ),
    }));
  };

  const disconnectBoard = (id) => {
    setSettings((current) => ({
      ...current,
      smartboards: current.smartboards.map((board) =>
        board.id === id
          ? { ...board, connected: false, detail: "Terakhir diputus · belum terhubung" }
          : board
      ),
    }));
  };

  const exportClassData = () => {
    const classes = localStorage.getItem("dolan_classes_v1") || "[]";
    const students = localStorage.getItem("dolan_students_v1") || "[]";
    const blob = new Blob([`{"classes":${classes},"students":${students}}`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "data-kelas-dolan.json";
    link.click();
    URL.revokeObjectURL(url);
  };

  const deleteAccount = () => {
    if (!window.confirm("Hapus akun dan data pengaturan lokal?")) return;
    localStorage.removeItem("dolan_settings_v1");
    localStorage.removeItem("dolan_classes_v1");
    localStorage.removeItem("dolan_students_v1");
    setSettings(defaultSettings);
    setProfileDraft(defaultSettings.profile);
  };

  return (
    <DashboardLayout>
      <div className="settings-page">
        <h1 className="page-main-title">Pengaturan</h1>

        <form className="card settings-card" onSubmit={saveProfile}>
          <h2 className="section-title">Profil guru</h2>
          <div className="profile-row">
            <div className="profile-avatar">
              {profileDraft.photo
                ? <img src={profileDraft.photo} alt="Foto profil guru" />
                : getInitials(profileDraft.name)}
            </div>
            <button type="button" className="btn-secondary-light" onClick={() => photoInputRef.current?.click()}>
              Ganti foto
            </button>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={selectProfilePhoto}
              hidden
            />
          </div>

          <div className="settings-grid">
            <label>
              <span>Nama lengkap</span>
              <input
                type="text"
                required
                value={profileDraft.name}
                onChange={(event) => setProfileDraft((draft) => ({ ...draft, name: event.target.value }))}
              />
            </label>
            <label>
              <span>Email</span>
              <input
                type="email"
                required
                value={profileDraft.email}
                onChange={(event) => setProfileDraft((draft) => ({ ...draft, email: event.target.value }))}
              />
            </label>
            <label>
              <span>Mapel utama</span>
              <select
                value={profileDraft.subject}
                onChange={(event) => setProfileDraft((draft) => ({ ...draft, subject: event.target.value }))}
              >
                <option>Matematika</option>
                <option>Biologi</option>
                <option>Sejarah</option>
                <option>Fisika</option>
              </select>
            </label>
            <label>
              <span>Sekolah</span>
              <input
                type="text"
                value={profileDraft.school}
                onChange={(event) => setProfileDraft((draft) => ({ ...draft, school: event.target.value }))}
              />
            </label>
          </div>
          <div className="settings-save-row">
            <button type="submit" className="btn-primary">Simpan profil</button>
          </div>
          {profileMessage && <p className="profile-save-message" role="status">{profileMessage}</p>}
        </form>

        <section className="card settings-card">
          <div className="section-header">
            <h2 className="section-title">Smartboard terhubung</h2>
            <button type="button" className="btn-teal" onClick={() => toggleSmartboard(settings.smartboards[0]?.id)}>
              Hubungkan smartboard
            </button>
          </div>
          <div className="smartboard-list">
            {settings.smartboards.map((board) => (
              <div className="smartboard-row" key={board.id}>
                <div className="smartboard-icon">▣</div>
                <div className="smartboard-info">
                  <strong>{board.name}</strong>
                  <span>{board.detail}</span>
                </div>
                <button
                  type="button"
                  className={board.connected ? "disconnect-button" : "connect-button"}
                  onClick={() => board.connected ? disconnectBoard(board.id) : toggleSmartboard(board.id)}
                >
                  {board.connected ? "Putuskan" : "Hubungkan"}
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="card settings-card">
          <h2 className="section-title">Preferensi game</h2>
          <div className="settings-grid">
            <label>
              <span>Durasi default per soal</span>
              <select
                value={settings.preferences.duration}
                onChange={(event) => setPreference("duration", event.target.value)}
              >
                <option>20 detik</option>
                <option>30 detik</option>
                <option>45 detik</option>
                <option>60 detik</option>
              </select>
            </label>
            <label>
              <span>Mode default</span>
              <select
                value={settings.preferences.mode}
                onChange={(event) => setPreference("mode", event.target.value)}
              >
                <option>Latihan (semua main sampai akhir)</option>
                <option>Arena (eliminasi + revival)</option>
              </select>
            </label>
          </div>

          <ToggleRow
            title="Tampilkan pembahasan"
            subtitle="Pembahasan muncul di HP siswa setelah jawaban dibuka"
            checked={settings.preferences.showDiscussion}
            onChange={(value) => setPreference("showDiscussion", value)}
          />
          <ToggleRow
            title="Efek suara di smartboard"
            subtitle="Bunyi saat timer habis dan saat petak ditebak"
            checked={settings.preferences.soundEffects}
            onChange={(value) => setPreference("soundEffects", value)}
          />
          <ToggleRow
            title="Acak urutan opsi jawaban"
            subtitle="Mengurangi siswa yang saling menyontek pilihan huruf"
            checked={settings.preferences.shuffleAnswers}
            onChange={(value) => setPreference("shuffleAnswers", value)}
          />
        </section>

        <section className="card settings-card">
          <h2 className="section-title">Keamanan dan notifikasi</h2>
          <div className="security-grid">
            <label>
              <span>Keluarkan otomatis di smartboard</span>
              <select
                value={settings.security.inactivity}
                onChange={(event) => setSecurity("inactivity", event.target.value)}
              >
                <option>15 menit tidak aktif</option>
                <option>30 menit tidak aktif</option>
                <option>60 menit tidak aktif</option>
              </select>
            </label>
            <button type="button" className="btn-secondary-light">Ganti kata sandi</button>
          </div>
          <ToggleRow
            title="Pengingat sebelum sesi terjadwal"
            subtitle="Notifikasi 10 menit sebelum sesi dimulai"
            checked={settings.security.sessionReminder}
            onChange={(value) => setSecurity("sessionReminder", value)}
          />
          <ToggleRow
            title="Ringkasan mingguan lewat email"
            subtitle="Rekap capaian kelas setiap Senin pagi"
            checked={settings.security.weeklyEmail}
            onChange={(value) => setSecurity("weeklyEmail", value)}
          />
        </section>

        <section className="card privacy-card">
          <h2 className="section-title">Data dan privasi</h2>
          <p>Data siswa adalah data anak di bawah umur. Simpan seperlunya, sesuai UU Pelindungan Data Pribadi.</p>
          <ToggleRow
            title="Hapus data siswa di akhir tahun ajaran"
            subtitle="Nama dan jawaban siswa dihapus; rekap kelas anonim tetap disimpan"
            checked={true}
            readOnly
          />
          <div className="privacy-actions">
            <button type="button" className="btn-secondary-light" onClick={exportClassData}>Ekspor data kelas</button>
            <button type="button" className="danger-button" onClick={deleteAccount}>Hapus akun</button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

function ToggleRow({ title, subtitle, checked, onChange, readOnly = false }) {
  return (
    <div className="toggle-row">
      <div>
        <strong>{title}</strong>
        <span>{subtitle}</span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={readOnly}
        className={`toggle-switch ${checked ? "active" : ""}`}
        onClick={() => onChange?.(!checked)}
      >
        <span />
      </button>
    </div>
  );
}
