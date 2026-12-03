import { useEffect, useState } from "react";
import {
  ambilBankSoal,
  ambilDaftarSesi,
  buatSesiArena,
  formatKodePin,
  hapusSoal,
  tambahSoalBaru,
} from "../api/game";

const FORM_SOAL_AWAL = {
  mataPelajaran: "Matematika",
  bab: "Bab 3 Fungsi",
  pertanyaan: "",
  pilihanA: "",
  pilihanB: "",
  pilihanC: "",
  pilihanD: "",
  kunciJawaban: "A",
  poin: 100,
  durasiDetik: 30,
};

const TIM_DEFAULT = [
  "Tim Komering",
  "Tim Ogan",
  "Tim Musi",
  "Tim Lematang",
];

function DashboardGuru({ onSesiDibuat, onBukaSmartboard }) {
  const [bankSoal, setBankSoal] = useState([]);
  const [daftarSesi, setDaftarSesi] = useState([]);
  const [filterMapel, setFilterMapel] = useState("Semua");
  const [filterBab, setFilterBab] = useState("Semua");
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const [pesanSukses, setPesanSukses] = useState(null);

  const [formSoal, setFormSoal] = useState(FORM_SOAL_AWAL);
  const [menyimpanSoal, setMenyimpanSoal] = useState(false);

  const [judulSesi, setJudulSesi] = useState("Kuis Kelas Nusantara");
  const [mapelSesi, setMapelSesi] = useState("Semua Mapel");
  const [namaTimList, setNamaTimList] = useState(TIM_DEFAULT);
  const [membuatSesi, setMembuatSesi] = useState(false);

  const muatDataGuru = async () => {
    setSedangMemuat(true);
    setGalat(null);
    try {
      const [soalData, sesiData] = await Promise.all([
        ambilBankSoal(),
        ambilDaftarSesi(),
      ]);
      setBankSoal(Array.isArray(soalData) ? soalData : []);
      setDaftarSesi(Array.isArray(sesiData) ? sesiData : []);
    } catch (err) {
      setGalat(err.message || "Gagal memuat data Dashboard Guru.");
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    let batal = false;
    Promise.all([ambilBankSoal(), ambilDaftarSesi()])
      .then(([soalData, sesiData]) => {
        if (batal) return;
        setBankSoal(Array.isArray(soalData) ? soalData : []);
        setDaftarSesi(Array.isArray(sesiData) ? sesiData : []);
        setGalat(null);
      })
      .catch((err) => {
        if (!batal) {
          setGalat(err.message || "Gagal memuat data Dashboard Guru.");
        }
      })
      .finally(() => {
        if (!batal) setSedangMemuat(false);
      });
    return () => {
      batal = true;
    };
  }, []);

  const daftarMapelUnik = [
    "Semua",
    ...new Set(bankSoal.map((s) => s.mataPelajaran)),
  ];
  const daftarBabUnik = [
    "Semua",
    ...new Set(
      bankSoal
        .filter((s) => filterMapel === "Semua" || s.mataPelajaran === filterMapel)
        .map((s) => s.bab)
    ),
  ];

  const soalTersaring = bankSoal.filter((s) => {
    const cocokMapel = filterMapel === "Semua" || s.mataPelajaran === filterMapel;
    const cocokBab = filterBab === "Semua" || s.bab === filterBab;
    return cocokMapel && cocokBab;
  });

  const handleSimpanSoal = async (e) => {
    e.preventDefault();
    setMenyimpanSoal(true);
    setGalat(null);
    setPesanSukses(null);
    try {
      const baru = await tambahSoalBaru(formSoal);
      setBankSoal((prev) => [...prev, baru]);
      setFormSoal({
        ...FORM_SOAL_AWAL,
        mataPelajaran: formSoal.mataPelajaran,
        bab: formSoal.bab,
      });
      setPesanSukses(`Soal "${baru.pertanyaan.slice(0, 45)}..." berhasil disimpan ke MySQL.`);
    } catch (err) {
      setGalat(err.message || "Gagal menyimpan soal baru.");
    } finally {
      setMenyimpanSoal(false);
    }
  };

  const handleHapusSoal = async (id) => {
    setGalat(null);
    setPesanSukses(null);
    try {
      await hapusSoal(id);
      setBankSoal((prev) => prev.filter((item) => item.id !== id));
      setPesanSukses("Soal berhasil dihapus dari bank soal.");
    } catch (err) {
      setGalat(err.message || "Gagal menghapus soal.");
    }
  };

  const handleBuatSesi = async (e) => {
    e.preventDefault();
    setMembuatSesi(true);
    setGalat(null);
    setPesanSukses(null);
    try {
      const sesiBaru = await buatSesiArena({
        judulSesi,
        mataPelajaran: mapelSesi,
        namaTimList,
      });
      await muatDataGuru();
      setPesanSukses(
        `Sesi Arena berhasil dibuat! Kode PIN Game: ${formatKodePin(sesiBaru.kodePin)}`
      );
      if (onSesiDibuat) onSesiDibuat(sesiBaru);
    } catch (err) {
      setGalat(err.message || "Gagal membuat sesi arena.");
    } finally {
      setMembuatSesi(false);
    }
  };

  if (sedangMemuat) {
    return <div className="loading-box">Memuat Bank Soal & Sesi Game DOLAN…</div>;
  }

  return (
    <div>
      {galat && (
        <div className="alert-error">
          <span>{galat}</span>
          <button type="button" className="btn btn-outline" onClick={muatDataGuru}>
            Coba lagi
          </button>
        </div>
      )}

      {pesanSukses && <div className="alert-success">{pesanSukses}</div>}

      <div className="guru-layout">
        {/* Kolom Kiri: Bank Soal per Bab & Mata Pelajaran */}
        <section className="card">
          <div className="card-title">
            <span>📚 Bank Soal Kelas ({soalTersaring.length})</span>
            <button type="button" className="btn btn-outline" onClick={muatDataGuru}>
              Muat Ulang
            </button>
          </div>

          <div className="filter-row">
            <select
              className="field-select"
              style={{ flex: 1, minWidth: "160px" }}
              value={filterMapel}
              onChange={(e) => {
                setFilterMapel(e.target.value);
                setFilterBab("Semua");
              }}
              aria-label="Filter Mata Pelajaran"
            >
              {daftarMapelUnik.map((m) => (
                <option key={m} value={m}>
                  Mapel: {m}
                </option>
              ))}
            </select>

            <select
              className="field-select"
              style={{ flex: 1, minWidth: "160px" }}
              value={filterBab}
              onChange={(e) => setFilterBab(e.target.value)}
              aria-label="Filter Bab"
            >
              {daftarBabUnik.map((b) => (
                <option key={b} value={b}>
                  Bab: {b}
                </option>
              ))}
            </select>
          </div>

          {soalTersaring.length === 0 ? (
            <p style={{ color: "var(--text-muted)" }}>
              Belum ada soal untuk filter ini. Tambahkan soal baru di panel kanan.
            </p>
          ) : (
            <div className="soal-list">
              {soalTersaring.map((soal, index) => (
                <article key={soal.id} className="soal-card">
                  <div className="soal-card-head">
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      <span className="badge badge-green">{soal.mataPelajaran}</span>
                      <span className="badge badge-slate">{soal.bab}</span>
                      <span className="badge badge-gold">
                        {soal.poin} poin • {soal.durasiDetik} dtk
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-danger-ghost"
                      onClick={() => handleHapusSoal(soal.id)}
                    >
                      Hapus
                    </button>
                  </div>

                  <p className="soal-pertanyaan">
                    {index + 1}. {soal.pertanyaan}
                  </p>

                  <div className="soal-opsi-grid">
                    {["A", "B", "C", "D"].map((huruf) => {
                      const teks = soal[`pilihan${huruf}`];
                      const adalahKunci = soal.kunciJawaban === huruf;
                      return (
                        <div
                          key={huruf}
                          className={`soal-opsi-item ${adalahKunci ? "kunci" : ""}`}
                        >
                          <strong>{huruf}.</strong> {teks} {adalahKunci ? "✓" : ""}
                        </div>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Kolom Kanan: Buat Sesi Arena & Tambah Soal */}
        <div className="guru-stack">
          <section className="card">
            <h2 className="card-title">🎮 Buat Sesi Arena & Kode PIN</h2>
            <form onSubmit={handleBuatSesi}>
              <div className="field-group">
                <label htmlFor="judulSesi">Judul Sesi Permainan</label>
                <input
                  id="judulSesi"
                  className="field-input"
                  value={judulSesi}
                  onChange={(e) => setJudulSesi(e.target.value)}
                  placeholder="Contoh: Kuis Bab 3 Fungsi - XI IPA 1"
                  required
                />
              </div>

              <div className="field-group">
                <label htmlFor="mapelSesi">Sumber Soal Arena</label>
                <select
                  id="mapelSesi"
                  className="field-select"
                  value={mapelSesi}
                  onChange={(e) => setMapelSesi(e.target.value)}
                >
                  <option value="Semua Mapel">Semua Mata Pelajaran</option>
                  {daftarMapelUnik
                    .filter((m) => m !== "Semua")
                    .map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                </select>
              </div>

              <div className="field-group">
                <label>Pengaturan 4 Tim Nusantara (Sudut Papan 5x5)</label>
                <div className="form-grid-2">
                  {namaTimList.map((nama, idx) => (
                    <input
                      key={idx}
                      className="field-input"
                      value={nama}
                      onChange={(e) => {
                        const salinan = [...namaTimList];
                        salinan[idx] = e.target.value;
                        setNamaTimList(salinan);
                      }}
                      placeholder={`Tim ${idx + 1}`}
                      required
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-gold"
                style={{ width: "100%" }}
                disabled={membuatSesi}
              >
                {membuatSesi ? "Membuat Sesi…" : "Buat Sesi Arena & Generate PIN"}
              </button>
            </form>

            {daftarSesi.length > 0 && (
              <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "10px" }}>
                <div style={{ fontSize: "0.84rem", fontWeight: 700, color: "var(--text-muted)" }}>
                  Sesi Terbaru
                </div>
                {daftarSesi.slice(0, 4).map((sesi) => (
                  <div key={sesi.id} className="sesi-item">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>{sesi.judulSesi}</div>
                      <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                        {sesi.mataPelajaran} • {sesi.jumlahPeserta} siswa bergabung
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span className="pin-highlight">{formatKodePin(sesi.kodePin)}</span>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onBukaSmartboard(sesi.kodePin)}
                      >
                        Buka Smartboard
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="card">
            <h2 className="card-title">✍️ Tambah Soal Baru</h2>
            <form onSubmit={handleSimpanSoal}>
              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="soalMapel">Mata Pelajaran</label>
                  <input
                    id="soalMapel"
                    className="field-input"
                    value={formSoal.mataPelajaran}
                    onChange={(e) =>
                      setFormSoal({ ...formSoal, mataPelajaran: e.target.value })
                    }
                    placeholder="Matematika"
                    required
                  />
                </div>
                <div className="field-group">
                  <label htmlFor="soalBab">Bab / Topik</label>
                  <input
                    id="soalBab"
                    className="field-input"
                    value={formSoal.bab}
                    onChange={(e) => setFormSoal({ ...formSoal, bab: e.target.value })}
                    placeholder="Bab 3 Fungsi"
                    required
                  />
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="soalTanya">Pertanyaan</label>
                <textarea
                  id="soalTanya"
                  className="field-textarea"
                  rows={3}
                  value={formSoal.pertanyaan}
                  onChange={(e) =>
                    setFormSoal({ ...formSoal, pertanyaan: e.target.value })
                  }
                  placeholder="Tulis pertanyaan kuis di sini…"
                  required
                />
              </div>

              <div className="form-grid-2">
                {["A", "B", "C", "D"].map((huruf) => (
                  <div className="field-group" key={huruf}>
                    <label htmlFor={`opsi${huruf}`}>Pilihan {huruf}</label>
                    <input
                      id={`opsi${huruf}`}
                      className="field-input"
                      value={formSoal[`pilihan${huruf}`]}
                      onChange={(e) =>
                        setFormSoal({
                          ...formSoal,
                          [`pilihan${huruf}`]: e.target.value,
                        })
                      }
                      placeholder={`Jawaban ${huruf}`}
                      required
                    />
                  </div>
                ))}
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label htmlFor="kunciJawaban">Kunci Jawaban</label>
                  <select
                    id="kunciJawaban"
                    className="field-select"
                    value={formSoal.kunciJawaban}
                    onChange={(e) =>
                      setFormSoal({ ...formSoal, kunciJawaban: e.target.value })
                    }
                  >
                    <option value="A">Pilihan A</option>
                    <option value="B">Pilihan B</option>
                    <option value="C">Pilihan C</option>
                    <option value="D">Pilihan D</option>
                  </select>
                </div>

                <div className="form-grid-2">
                  <div className="field-group">
                    <label htmlFor="poinSoal">Poin</label>
                    <input
                      id="poinSoal"
                      type="number"
                      min={10}
                      max={1000}
                      step={10}
                      className="field-input"
                      value={formSoal.poin}
                      onChange={(e) =>
                        setFormSoal({ ...formSoal, poin: Number(e.target.value) })
                      }
                      required
                    />
                  </div>
                  <div className="field-group">
                    <label htmlFor="durasiSoal">Detik</label>
                    <input
                      id="durasiSoal"
                      type="number"
                      min={5}
                      max={180}
                      className="field-input"
                      value={formSoal.durasiDetik}
                      onChange={(e) =>
                        setFormSoal({
                          ...formSoal,
                          durasiDetik: Number(e.target.value),
                        })
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%" }}
                disabled={menyimpanSoal}
              >
                {menyimpanSoal ? "Menyimpan…" : "Simpan Soal ke Bank Soal"}
              </button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

export default DashboardGuru;
