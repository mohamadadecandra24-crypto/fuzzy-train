import { useEffect, useMemo, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";

const initialClasses = [
  { id: "kelas-xi-ipa-2", name: "XI IPA 2", subject: "Matematika", year: "2025/2026 · Genap", code: "KLS-7Q2", studentCount: 32 },
  { id: "kelas-xi-ipa-1", name: "XI IPA 1", subject: "Matematika", year: "2025/2026 · Ganjil", code: "KLS-4M8", studentCount: 30 },
  { id: "kelas-x-ipa-1", name: "X IPA 1", subject: "Matematika", year: "2025/2026 · Ganjil", code: "KLS-9T5", studentCount: 31 },
];

const initialStudents = [
  { id: "s1", classId: "kelas-xi-ipa-2", name: "Rara Anggraini", nis: "20261040", team: "Komering", status: "Aktif" },
  { id: "s2", classId: "kelas-xi-ipa-2", name: "Dimas Saputra", nis: "20261041", team: "Ogan", status: "Aktif" },
  { id: "s3", classId: "kelas-xi-ipa-2", name: "Salsabila Putri", nis: "20261042", team: "Lematang", status: "Aktif" },
  { id: "s4", classId: "kelas-xi-ipa-2", name: "Fajar Ramadhan", nis: "20261043", team: "Musi", status: "Belum login" },
  { id: "s5", classId: "kelas-xi-ipa-2", name: "Nadia Kusuma", nis: "20261044", team: "Komering", status: "Aktif" },
  { id: "s6", classId: "kelas-xi-ipa-2", name: "Bagas Pratama", nis: "20261045", team: "Ogan", status: "Aktif" },
  { id: "s7", classId: "kelas-xi-ipa-2", name: "Intan Permata", nis: "20261046", team: "Lematang", status: "Aktif" },
  { id: "s8", classId: "kelas-xi-ipa-2", name: "Rizky Maulana", nis: "20261047", team: "Musi", status: "Belum login" },
];

const teams = ["Komering", "Ogan", "Lematang", "Musi"];
const teamColors = {
  Komering: ["#dbeafe", "#2563eb"],
  Ogan: ["#ffedd5", "#ea580c"],
  Lematang: ["#ccfbf1", "#0f766e"],
  Musi: ["#fce7f3", "#be185d"],
};

function readStored(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export default function KelasSiswa() {
  const [classes, setClasses] = useState(() => readStored("dolan_classes_v1", initialClasses));
  const [students, setStudents] = useState(() => readStored("dolan_students_v1", initialStudents));
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || "");
  const [showClassForm, setShowClassForm] = useState(false);
  const [editingClassId, setEditingClassId] = useState(null);
  const [classDraft, setClassDraft] = useState({ name: "", year: "2026/2027 · Ganjil", subject: "Matematika" });
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [studentDraft, setStudentDraft] = useState({ name: "", nis: "", team: "Komering" });

  useEffect(() => {
    localStorage.setItem("dolan_classes_v1", JSON.stringify(classes));
  }, [classes]);

  useEffect(() => {
    localStorage.setItem("dolan_students_v1", JSON.stringify(students));
  }, [students]);

  const activeClass = useMemo(
    () => classes.find((item) => item.id === selectedClassId) || classes[0],
    [classes, selectedClassId]
  );

  const activeStudents = useMemo(
    () => students.filter((item) => item.classId === activeClass?.id),
    [students, activeClass]
  );

  const openNewClass = () => {
    setEditingClassId(null);
    setClassDraft({ name: "", year: "2026/2027 · Ganjil", subject: "Matematika" });
    setShowClassForm(true);
  };

  const openEditClass = (item) => {
    setEditingClassId(item.id);
    setClassDraft({ name: item.name, year: item.year, subject: item.subject });
    setShowClassForm(true);
  };

  const saveClass = (event) => {
    event.preventDefault();
    if (!classDraft.name.trim()) return;
    if (editingClassId) {
      setClasses((items) => items.map((item) =>
        item.id === editingClassId
          ? { ...item, name: classDraft.name.trim(), year: classDraft.year, subject: classDraft.subject }
          : item
      ));
    } else {
      const id = `kelas-${Date.now()}`;
      const created = {
        id,
        name: classDraft.name.trim(),
        year: classDraft.year,
        subject: classDraft.subject,
        code: `KLS-${String(Date.now()).slice(-4)}`,
        studentCount: 0,
      };
      setClasses((items) => [...items, created]);
      setSelectedClassId(id);
    }
    setShowClassForm(false);
  };

  const acakTim = () => {
    if (!activeClass) return;

    setStudents((items) => {
      const classStudents = items
        .filter((item) => item.classId === activeClass.id)
        .map((item) => ({ ...item }));
      const teamAssignments = teams.flatMap((team) =>
        Array.from(
          { length: Math.ceil(classStudents.length / teams.length) },
          () => team
        )
      ).slice(0, classStudents.length);

      for (let index = teamAssignments.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [teamAssignments[index], teamAssignments[randomIndex]] =
          [teamAssignments[randomIndex], teamAssignments[index]];
      }

      return items.map((item) => {
        if (item.classId !== activeClass.id) return item;
        const studentIndex = classStudents.findIndex((student) => student.id === item.id);
        return { ...item, team: teamAssignments[studentIndex] };
      });
    });
  };

  const openNewStudent = () => {
    setEditingStudentId(null);
    setStudentDraft({ name: "", nis: "", team: "Komering" });
    setShowStudentForm(true);
  };

  const openEditStudent = (item) => {
    setEditingStudentId(item.id);
    setStudentDraft({ name: item.name, nis: item.nis, team: item.team });
    setShowStudentForm(true);
  };

  const saveStudent = (event) => {
    event.preventDefault();
    if (!studentDraft.name.trim() || !studentDraft.nis.trim()) return;
    if (editingStudentId) {
      setStudents((items) => items.map((item) =>
        item.id === editingStudentId
          ? {
              ...item,
              name: studentDraft.name.trim(),
              nis: studentDraft.nis.trim(),
              team: studentDraft.team,
            }
          : item
      ));
    } else {
      setStudents((items) => [
        ...items,
        {
          id: `s-${Date.now()}`,
          classId: activeClass.id,
          name: studentDraft.name.trim(),
          nis: studentDraft.nis.trim(),
          team: studentDraft.team,
          status: "Aktif",
        },
      ]);
    }
    setShowStudentForm(false);
    setEditingStudentId(null);
  };

  const deleteStudent = (studentId) => {
    setStudents((items) => items.filter((item) => item.id !== studentId));
  };

  if (!activeClass) {
    return (
      <DashboardLayout>
        <h1 className="page-main-title">Kelas & siswa</h1>
        <div className="card">
          <p className="page-subtitle">Belum ada kelas.</p>
          <button type="button" className="btn-primary" onClick={openNewClass}>+ Kelas</button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="class-page">
        <div className="page-top-bar">
          <div>
            <h1 className="page-main-title">Kelas & siswa</h1>
            <p className="page-subtitle">Siswa bergabung ke kelas dengan kode kelas. Tim default dipakai otomatis di Rebut Sawah.</p>
          </div>
        </div>

        <div className="class-layout">
          <aside className="class-sidebar card">
            <div className="section-header">
              <h2 className="section-title">Kelas saya</h2>
              <button type="button" className="btn-primary compact" onClick={openNewClass}>+ Kelas</button>
            </div>

            {showClassForm && (
              <form className="class-inline-form" onSubmit={saveClass}>
                <input
                  type="text"
                  required
                  placeholder="Nama kelas"
                  value={classDraft.name}
                  onChange={(event) => setClassDraft((draft) => ({ ...draft, name: event.target.value }))}
                />
                <select
                  value={classDraft.year}
                  onChange={(event) => setClassDraft((draft) => ({ ...draft, year: event.target.value }))}
                >
                  <option>2026/2027 · Ganjil</option>
                  <option>2026/2027 · Genap</option>
                  <option>2025/2026 · Ganjil</option>
                  <option>2025/2026 · Genap</option>
                </select>
                <div className="inline-form-actions">
                  <button type="button" className="btn-secondary-light" onClick={() => setShowClassForm(false)}>Batal</button>
                  <button type="submit" className="btn-primary compact">Simpan</button>
                </div>
              </form>
            )}

            <div className="class-list">
              {classes.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`class-list-item ${item.id === activeClass.id ? "active" : ""}`}
                  onClick={() => setSelectedClassId(item.id)}
                >
                  <span>
                    <strong>{item.name}</strong>
                    <small>Kode bergabung: {item.code}</small>
                  </span>
                  <span>{students.filter((student) => student.classId === item.id).length} siswa</span>
                </button>
              ))}
            </div>
          </aside>

          <section className="class-content">
            <div className="class-summary card">
              <div>
                <h2 className="section-title">{activeClass.name}</h2>
                <p className="page-subtitle">{activeClass.subject} · {activeClass.year} · kode bergabung {activeClass.code}</p>
              </div>
              <div className="header-actions">
                <button type="button" className="btn-secondary-light" onClick={() => openEditClass(activeClass)}>Edit kelas</button>
                <button type="button" className="btn-secondary-light" onClick={acakTim}>Acak tim</button>
                <button type="button" className="btn-secondary-light" disabled>Impor CSV</button>
                <button type="button" className="btn-primary" onClick={openNewStudent}>+ Tambah siswa</button>
              </div>
            </div>

            {showStudentForm && (
              <form className="student-inline-form card" onSubmit={saveStudent}>
                <label>
                  <span>Nama siswa</span>
                  <input
                    type="text"
                    required
                    placeholder="Nama lengkap"
                    value={studentDraft.name}
                    onChange={(event) => setStudentDraft((draft) => ({ ...draft, name: event.target.value }))}
                  />
                </label>
                <label>
                  <span>NIS</span>
                  <input
                    type="text"
                    required
                    placeholder="Nomor induk"
                    value={studentDraft.nis}
                    onChange={(event) => setStudentDraft((draft) => ({ ...draft, nis: event.target.value }))}
                  />
                </label>
                <label>
                  <span>Tim default</span>
                  <select
                    value={studentDraft.team}
                    onChange={(event) => setStudentDraft((draft) => ({ ...draft, team: event.target.value }))}
                  >
                    {teams.map((team) => <option key={team}>{team}</option>)}
                  </select>
                </label>
                <div className="student-form-actions">
                  <button type="button" className="btn-secondary-light" onClick={() => setShowStudentForm(false)}>Batal</button>
                  <button type="submit" className="btn-primary">{editingStudentId ? "Simpan perubahan" : "Simpan siswa"}</button>
                </div>
              </form>
            )}

            <div className="card table-wrap">
              <table className="student-table">
                <thead>
                  <tr>
                    <th>No</th>
                    <th>Nama</th>
                    <th>NIS</th>
                    <th>Tim default</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {activeStudents.map((item, index) => {
                    const [bg, fg] = teamColors[item.team] || teamColors.Komering;
                    return (
                      <tr key={item.id}>
                        <td>{index + 1}</td>
                        <td>{item.name}</td>
                        <td>{item.nis}</td>
                        <td><span className="team-badge" style={{ background: bg, color: fg }}>{item.team}</span></td>
                        <td><span className={`student-status ${item.status === "Aktif" ? "active" : "waiting"}`}>{item.status}</span></td>
                        <td className="student-actions">
                          <button type="button" className="inline-link-btn" onClick={() => openEditStudent(item)}>Edit</button>
                          <button type="button" className="inline-link-btn danger" onClick={() => deleteStudent(item.id)}>Hapus</button>
                        </td>
                      </tr>
                    );
                  })}
                  {activeStudents.length === 0 && (
                    <tr><td colSpan="6" className="empty-table">Belum ada siswa pada kelas ini.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
