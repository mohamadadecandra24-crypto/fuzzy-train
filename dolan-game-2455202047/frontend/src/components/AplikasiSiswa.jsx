import { useCallback, useEffect, useState } from "react";
import {
  ambilBankSoal,
  ambilDetailSesi,
  ambilRiwayatPeserta,
  formatKodePin,
  gabungSesiSiswa,
  kirimJawabanSiswa,
} from "../api/game";

function AplikasiSiswa({ kodePinDefault }) {
  const [kodePin, setKodePin] = useState(kodePinDefault || "615207");
  const [namaSiswa, setNamaSiswa] = useState("");
  const [daftarTim, setDaftarTim] = useState([]);
  const [timTerpilihId, setTimTerpilihId] = useState(null);

  const [peserta, setPeserta] = useState(null);
  const [sesi, setSesi] = useState(null);
  const [riwayatData, setRiwayatData] = useState(null);
  const [bankSoalLatihan, setBankSoalLatihan] = useState([]);
  const [indeksLatihan, setIndeksLatihan] = useState(0);

  const [subTab, setSubTab] = useState("arena");
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [sedangKirim, setSedangKirim] = useState(false);
  const [galat, setGalat] = useState(null);
  const [umpanBalik, setUmpanBalik] = useState(null);
  const [kunciSudahDijawab, setKunciSudahDijawab] = useState(null);

  const muatPratinjauTim = useCallback(async (pinTarget) => {
    setSedangMemuat(true);
    setGalat(null);
    try {
      const data = await ambilDetailSesi(pinTarget);
      setDaftarTim(data.tim || []);
      if (data.tim?.length > 0) {
        setTimTerpilihId((prev) =>
          data.tim.some((t) => t.id === prev) ? prev : data.tim[0].id
        );
      }
    } catch (err) {
      setDaftarTim([]);
      setGalat(err.message || "Gagal memeriksa Kode PIN game.");
    } finally {
      setSedangMemuat(false);
    }
  }, []);

  useEffect(() => {
    let batal = false;
    const targetPin = kodePinDefault || "615207";
    ambilDetailSesi(targetPin)
      .then((data) => {
        if (batal) return;
        setDaftarTim(data.tim || []);
        setGalat(null);
        if (data.tim?.length > 0) {
          setTimTerpilihId((prev) =>
            data.tim.some((t) => t.id === prev) ? prev : data.tim[0].id
          );
        }
      })
      .catch((err) => {
        if (!batal) {
          setDaftarTim([]);
          setGalat(err.message || "Gagal memeriksa Kode PIN game.");
        }
      })
      .finally(() => {
        if (!batal) setSedangMemuat(false);
      });
    return () => {
      batal = true;
    };
  }, [kodePinDefault]);

  const segarkanStatusSiswa = useCallback(async () => {
    if (!peserta || !sesi) return;
    try {
      const [sesiTerbaru, riwayatTerbaru] = await Promise.all([
        ambilDetailSesi(sesi.kodePin),
        ambilRiwayatPeserta(peserta.id),
      ]);
      setSesi(sesiTerbaru);
      setRiwayatData(riwayatTerbaru);
      if (riwayatTerbaru?.peserta) {
        setPeserta(riwayatTerbaru.peserta);
      }
    } catch {
      // Polling diam-diam agar tidak mengganggu interaksi siswa
    }
  }, [peserta, sesi]);

  useEffect(() => {
    if (!peserta || !sesi) return undefined;
    const timer = setInterval(segarkanStatusSiswa, 2000);
    return () => clearInterval(timer);
  }, [peserta, sesi, segarkanStatusSiswa]);

  const handleGabung = async (e) => {
    e.preventDefault();
    setSedangKirim(true);
    setGalat(null);
    setUmpanBalik(null);
    try {
      const res = await gabungSesiSiswa({
        kodePin,
        namaSiswa,
        timId: timTerpilihId,
      });
      setPeserta(res.peserta);
      setSesi(res.sesi);
      const [riwayatRes, soalRes] = await Promise.all([
        ambilRiwayatPeserta(res.peserta.id),
        ambilBankSoal(),
      ]);
      setRiwayatData(riwayatRes);
      setBankSoalLatihan(Array.isArray(soalRes) ? soalRes : []);
    } catch (err) {
      setGalat(err.message || "Gagal bergabung ke sesi permainan.");
    } finally {
      setSedangKirim(false);
    }
  };

  const handleJawabArena = async (huruf) => {
    if (!sesi?.soalAktif || !peserta || sedangKirim) return;
    const penandaSoal = `${sesi.id}-${sesi.petakAktif}-${sesi.soalAktif.id}`;
    if (kunciSudahDijawab === penandaSoal) return;

    setSedangKirim(true);
    setGalat(null);
    try {
      const res = await kirimJawabanSiswa({
        sesiId: sesi.id,
        pesertaId: peserta.id,
        timId: peserta.timId,
        soalId: sesi.soalAktif.id,
        petakIndeks: sesi.petakAktif,
        pilihanSiswa: huruf,
        modeLatihan: false,
      });
      setKunciSudahDijawab(penandaSoal);
      setUmpanBalik({ benar: res.benar, pesan: res.pesan });
      setSesi(res.sesi);
      if (res.peserta) setPeserta(res.peserta);
      const riwayatTerbaru = await ambilRiwayatPeserta(peserta.id);
      setRiwayatData(riwayatTerbaru);
    } catch (err) {
      setGalat(err.message || "Gagal mengirim jawaban arena.");
    } finally {
      setSedangKirim(false);
    }
  };

  const handleJawabLatihan = async (huruf) => {
    const soal = bankSoalLatihan[indeksLatihan];
    if (!soal || !peserta || sedangKirim) return;
    setSedangKirim(true);
    setGalat(null);
    try {
      const res = await kirimJawabanSiswa({
        sesiId: sesi.id,
        pesertaId: peserta.id,
        timId: peserta.timId,
        soalId: soal.id,
        pilihanSiswa: huruf,
        modeLatihan: true,
      });
      setUmpanBalik({ benar: res.benar, pesan: res.pesan });
      if (res.peserta) setPeserta(res.peserta);
      const riwayatTerbaru = await ambilRiwayatPeserta(peserta.id);
      setRiwayatData(riwayatTerbaru);
      if (bankSoalLatihan.length > 1) {
        setIndeksLatihan((prev) => (prev + 1) % bankSoalLatihan.length);
      }
    } catch (err) {
      setGalat(err.message || "Gagal mengirim jawaban latihan.");
    } finally {
      setSedangKirim(false);
    }
  };

  // Tampilan Form Gabung Sesi (belum masuk)
  if (!peserta || !sesi) {
    return (
      <div className="siswa-wrap">
        <section className="card">
          <h2 className="card-title">📱 Masuk Arena DOLAN Siswa</h2>

          {galat && (
            <div className="alert-error">
              <span>{galat}</span>
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => muatPratinjauTim(kodePin)}
              >
                Coba lagi
              </button>
            </div>
          )}

          <form onSubmit={handleGabung}>
            <div className="field-group">
              <label htmlFor="pinSiswa">Kode PIN Game</label>
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  id="pinSiswa"
                  className="field-input"
                  value={kodePin}
                  onChange={(e) => setKodePin(e.target.value)}
                  placeholder="Contoh: 615 207"
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => muatPratinjauTim(kodePin)}
                >
                  Cek PIN
                </button>
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="namaSiswa">Nama Lengkap / Panggilan</label>
              <input
                id="namaSiswa"
                className="field-input"
                value={namaSiswa}
                onChange={(e) => setNamaSiswa(e.target.value)}
                placeholder="Masukkan namamu…"
                required
              />
            </div>

            <div className="field-group">
              <label>Pilih Tim Nusantara</label>
              {sedangMemuat ? (
                <div className="loading-box" style={{ padding: "16px" }}>
                  Memuat daftar tim…
                </div>
              ) : daftarTim.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  Masukkan PIN yang valid lalu klik "Cek PIN" untuk memilih tim.
                </p>
              ) : (
                <div className="tim-select-grid">
                  {daftarTim.map((tim) => {
                    const terpilih = timTerpilihId === tim.id;
                    return (
                      <button
                        key={tim.id}
                        type="button"
                        className={`tim-pick-card ${terpilih ? "terpilih" : ""}`}
                        style={{
                          borderColor: terpilih ? tim.warna : "#e2e8f0",
                          color: terpilih ? tim.warna : "var(--text-main)",
                        }}
                        onClick={() => setTimTerpilihId(tim.id)}
                      >
                        <span style={{ fontSize: "1.4rem" }}>{tim.ikon}</span>
                        <span>{tim.namaTim}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", padding: "12px" }}
              disabled={sedangKirim || daftarTim.length === 0}
            >
              {sedangKirim ? "Bergabung…" : "Gabung ke Arena Sekarang"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  // Tampilan Setelah Gabung (Mobile-First)
  const akurasi =
    peserta.totalJawaban > 0
      ? Math.round((peserta.jawabanBenar / peserta.totalJawaban) * 100)
      : 0;
  const penandaSoalAktif = sesi.soalAktif
    ? `${sesi.id}-${sesi.petakAktif}-${sesi.soalAktif.id}`
    : null;
  const sudahMenjawabAktif = penandaSoalAktif && kunciSudahDijawab === penandaSoalAktif;
  const soalLatihanSaatIni = bankSoalLatihan[indeksLatihan];
  const timGiliran = sesi.tim?.find((t) => t.id === sesi.giliranTimId);

  return (
    <div className="siswa-wrap">
      {/* Header Identitas Siswa */}
      <section
        className="card"
        style={{ borderTop: `5px solid ${peserta.warnaTim || "#15803d"}` }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>{peserta.namaSiswa}</div>
            <div style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              {peserta.ikonTim} {peserta.namaTim} • PIN {formatKodePin(sesi.kodePin)}
            </div>
          </div>
          <button
            type="button"
            className="btn btn-outline"
            style={{ padding: "6px 10px", fontSize: "0.8rem" }}
            onClick={() => {
              setPeserta(null);
              setSesi(null);
              setUmpanBalik(null);
            }}
          >
            Keluar
          </button>
        </div>

        {/* Kartu Statistik Skor Individu & Peringkat Tim */}
        <div className="stat-grid-3" style={{ marginTop: "12px" }}>
          <div className="stat-box">
            <strong>{peserta.skorIndividu}</strong>
            <span>Skor Saya</span>
          </div>
          <div className="stat-box">
            <strong>#{riwayatData?.peringkatTim || "-"}</strong>
            <span>Peringkat Tim</span>
          </div>
          <div className="stat-box">
            <strong>{akurasi}%</strong>
            <span>Akurasi ({peserta.jawabanBenar}/{peserta.totalJawaban})</span>
          </div>
        </div>
      </section>

      {galat && (
        <div className="alert-error">
          <span>{galat}</span>
          <button type="button" className="btn btn-outline" onClick={segarkanStatusSiswa}>
            Coba lagi
          </button>
        </div>
      )}

      {umpanBalik && (
        <div className={umpanBalik.benar ? "alert-success" : "alert-error"}>
          <span>{umpanBalik.pesan}</span>
        </div>
      )}

      {/* Navigasi Sub-Tab Arena Kuis vs Latihan Mandiri */}
      <div className="subtab-bar">
        <button
          type="button"
          className={`subtab-btn ${subTab === "arena" ? "aktif" : ""}`}
          onClick={() => setSubTab("arena")}
        >
          ⚡ Jawab Cepat Arena
        </button>
        <button
          type="button"
          className={`subtab-btn ${subTab === "latihan" ? "aktif" : ""}`}
          onClick={() => setSubTab("latihan")}
        >
          📖 Latihan & Riwayat
        </button>
      </div>

      {subTab === "arena" && (
        <section className="card">
          <div className="card-title">
            <span>🎯 Soal Arena Kelas</span>
            {timGiliran && (
              <span className="badge badge-green">
                Giliran: {timGiliran.ikon} {timGiliran.namaTim}
              </span>
            )}
          </div>

          {sesi.soalAktif ? (
            <div>
              {sesi.soalAktif.penggandaPoin > 1 && (
                <div style={{ marginBottom: "8px" }}>
                  <span className="badge badge-gold">✨ Lumbung Ilmu • 2× Poin!</span>
                </div>
              )}
              <p style={{ fontWeight: 700, margin: "0 0 6px", lineHeight: 1.45 }}>
                {sesi.soalAktif.pertanyaan}
              </p>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                {sesi.soalAktif.namaPetak} • {sesi.soalAktif.poin * (sesi.soalAktif.penggandaPoin || 1)} poin
              </div>

              <div className="jawab-cepat-grid">
                {["A", "B", "C", "D"].map((huruf) => (
                  <button
                    key={huruf}
                    type="button"
                    className={`btn-jawab-cepat btn-jawab-${huruf}`}
                    disabled={sedangKirim || Boolean(sudahMenjawabAktif)}
                    onClick={() => handleJawabArena(huruf)}
                  >
                    <span style={{ fontSize: "1.1rem" }}>Pilihan {huruf}</span>
                    <span style={{ fontWeight: 500, fontSize: "0.82rem", opacity: 0.95 }}>
                      {sesi.soalAktif[`pilihan${huruf}`]}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "18px 8px", color: "var(--text-muted)" }}>
              <div style={{ fontSize: "2rem", marginBottom: "6px" }}>⏳</div>
              <strong>Menunggu soal dibuka di Smartboard…</strong>
              <p style={{ fontSize: "0.84rem", marginTop: "6px" }}>
                Begitu guru membuka petak di layar kelas, tombol jawab cepat A, B, C, D akan muncul otomatis di sini.
              </p>
            </div>
          )}

          {/* Mini Klasemen Tim */}
          <div style={{ marginTop: "18px", borderTop: "1px solid var(--border)", paddingTop: "12px" }}>
            <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "8px" }}>
              Klasemen Tim Saat Ini
            </div>
            <div className="klasemen-list">
              {sesi.klasemen.map((t, idx) => (
                <div key={t.id} className="klasemen-row" style={{ padding: "8px 10px" }}>
                  <span>
                    <strong>#{idx + 1}</strong> {t.ikon} {t.namaTim}
                  </span>
                  <strong style={{ color: t.warna }}>{t.skor} pts</strong>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {subTab === "latihan" && (
        <div className="guru-stack">
          <section className="card">
            <div className="card-title">
              <span>🧠 Latihan Mandiri</span>
              {bankSoalLatihan.length > 0 && (
                <span className="badge badge-slate">
                  Soal {indeksLatihan + 1}/{bankSoalLatihan.length}
                </span>
              )}
            </div>

            {soalLatihanSaatIni ? (
              <div>
                <div style={{ display: "flex", gap: "6px", marginBottom: "8px", flexWrap: "wrap" }}>
                  <span className="badge badge-green">{soalLatihanSaatIni.mataPelajaran}</span>
                  <span className="badge badge-slate">{soalLatihanSaatIni.bab}</span>
                </div>
                <p style={{ fontWeight: 700, margin: "0 0 10px" }}>
                  {soalLatihanSaatIni.pertanyaan}
                </p>

                <div className="arena-opsi-list">
                  {["A", "B", "C", "D"].map((huruf) => (
                    <button
                      key={huruf}
                      type="button"
                      className="arena-opsi-btn"
                      disabled={sedangKirim}
                      onClick={() => handleJawabLatihan(huruf)}
                    >
                      <span className="huruf-chip">{huruf}</span>
                      <span>{soalLatihanSaatIni[`pilihan${huruf}`]}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p style={{ color: "var(--text-muted)" }}>Belum ada soal latihan tersedia.</p>
            )}
          </section>

          <section className="card">
            <h2 className="card-title">📜 Riwayat Latihan & Kuis Saya</h2>
            {!riwayatData?.riwayat || riwayatData.riwayat.length === 0 ? (
              <p style={{ color: "var(--text-muted)", fontSize: "0.86rem" }}>
                Belum ada riwayat jawaban. Coba jawab soal di Arena atau Latihan Mandiri!
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                {riwayatData.riwayat.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      border: "1px solid var(--border)",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      background: item.benar ? "#f0fdf4" : "#fef2f2",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: "4px" }}>
                      <span style={{ fontWeight: 700 }}>
                        {item.modeLatihan ? "Latihan Mandiri" : "Arena Kelas"} • {item.mataPelajaran}
                      </span>
                      <span style={{ fontWeight: 800, color: item.benar ? "#15803d" : "#b91c1c" }}>
                        {item.benar ? `+${item.poinDidapat} pts` : `Salah (Kunci ${item.kunciJawaban})`}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.84rem", fontWeight: 600 }}>{item.pertanyaan}</div>
                    <div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "3px" }}>
                      Jawabanmu: {item.pilihanSiswa}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default AplikasiSiswa;
