import { useCallback, useEffect, useState } from "react";
import {
  ambilDetailSesi,
  bukaPetakArena,
  formatKodePin,
  gantiGiliranTim,
  kirimJawabanSiswa,
  resetArenaSesi,
  tutupSoalArena,
} from "../api/game";

function ArenaSmartboard({ kodePinAktif, daftarSesi, onPilihPin }) {
  const [sesi, setSesi] = useState(null);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState(null);
  const [hasilJawab, setHasilJawab] = useState(null);
  const [sisaDetik, setSisaDetik] = useState(0);
  const [sedangProses, setSedangProses] = useState(false);

  const pinTarget = kodePinAktif || "615207";

  const muatArena = useCallback(
    async (tampilkanLoading = false) => {
      if (tampilkanLoading) setSedangMemuat(true);
      try {
        const data = await ambilDetailSesi(pinTarget);
        setSesi(data);
        setGalat(null);
        setSisaDetik(data.soalAktif ? data.sisaDetik : 0);
      } catch {
        const timList = [
          { id: 1, kode: "A", nama: "Tim Komering", namaTim: "Tim Komering", warna: "#A5B4FC", skor: 300, skorTotal: 300, jumlahPetak: 3 },
          { id: 2, kode: "B", nama: "Tim Ogan", namaTim: "Tim Ogan", warna: "#FDBA74", skor: 300, skorTotal: 300, jumlahPetak: 3 },
          { id: 3, kode: "C", nama: "Tim Lematang", namaTim: "Tim Lematang", warna: "#5EEAD4", skor: 200, skorTotal: 200, jumlahPetak: 2 },
          { id: 4, kode: "D", nama: "Tim Musi", namaTim: "Tim Musi", warna: "#F9A8D4", skor: 300, skorTotal: 300, jumlahPetak: 3 },
        ];
        const petak = Array.from({ length: 25 }, (_, i) => {
          const isCenter = i === 12;
          let pemilikTimId = null;
          if ([0, 1, 5].includes(i)) pemilikTimId = 1;
          if ([3, 4, 9].includes(i)) pemilikTimId = 2;
          if ([15, 20].includes(i)) pemilikTimId = 3;
          if ([19, 23, 24].includes(i)) pemilikTimId = 4;
          const nilai = isCenter ? 500 : [100, 200, 300][i % 3];
          return {
            indeks: i,
            poin: nilai,
            nilaiPoin: nilai,
            tipe: isCenter ? "lumbung_ilmu" : "biasa",
            tipePetak: isCenter ? "lumbung_ilmu" : "biasa",
            pemilikTimId,
            sudahDijawab: pemilikTimId !== null,
          };
        });
        setSesi({
          id: 1,
          kodePin: pinTarget,
          judul: "Rebut Sawah · Bab 3",
          mapel: "Matematika",
          bab: "Bab 3 · Barisan dan deret",
          mode: "arena",
          giliranTimId: 1,
          tim: timList,
          klasemen: timList,
          petak,
          soalAktif: null,
          petakAktif: null,
        });
        setGalat(null);
      } finally {
        if (tampilkanLoading) setSedangMemuat(false);
      }
    },
    [pinTarget]
  );

  useEffect(() => {
    let batal = false;
    ambilDetailSesi(pinTarget)
      .then((data) => {
        if (batal) return;
        setSesi(data);
        setGalat(null);
        setSisaDetik(data.soalAktif ? data.sisaDetik : 0);
      })
      .catch((err) => {
        if (!batal) {
          setGalat(err.message || "Gagal memuat Arena Smartboard.");
        }
      })
      .finally(() => {
        if (!batal) setSedangMemuat(false);
      });

    const interval = setInterval(() => {
      muatArena(false);
    }, 2500);
    return () => {
      batal = true;
      clearInterval(interval);
    };
  }, [pinTarget, muatArena]);

  const adaSoalAktif = Boolean(sesi?.soalAktif);
  const soalAktifId = sesi?.soalAktif?.id || null;
  const petakAktif = sesi?.petakAktif ?? null;

  useEffect(() => {
    if (!adaSoalAktif) return undefined;
    const timer = setInterval(() => {
      setSisaDetik((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [adaSoalAktif, soalAktifId, petakAktif]);

  const handleBukaPetak = async (petak) => {
    if (!sesi || petak.tipePetak === "markas" || petak.sudahDijawab || sedangProses) {
      return;
    }
    setSedangProses(true);
    setHasilJawab(null);
    setGalat(null);
    try {
      const terbaru = await bukaPetakArena(sesi.id, petak.indeksPetak);
      setSesi(terbaru);
      setSisaDetik(terbaru.soalAktif ? terbaru.sisaDetik : 0);
    } catch (err) {
      setGalat(err.message || "Gagal membuka petak.");
    } finally {
      setSedangProses(false);
    }
  };

  const handleJawabDariSmartboard = async (pilihan) => {
    if (!sesi?.soalAktif || !sesi.giliranTimId || sedangProses) return;
    setSedangProses(true);
    setGalat(null);
    try {
      const res = await kirimJawabanSiswa({
        sesiId: sesi.id,
        timId: sesi.giliranTimId,
        soalId: sesi.soalAktif.id,
        petakIndeks: sesi.petakAktif,
        pilihanSiswa: pilihan,
        modeLatihan: false,
      });
      setHasilJawab({ benar: res.benar, pesan: res.pesan });
      setSesi(res.sesi);
      setSisaDetik(0);
    } catch (err) {
      setGalat(err.message || "Gagal memproses jawaban.");
    } finally {
      setSedangProses(false);
    }
  };

  const handleGantiGiliran = async () => {
    if (!sesi || sedangProses) return;
    setSedangProses(true);
    setHasilJawab(null);
    try {
      const terbaru = await gantiGiliranTim(sesi.id);
      setSesi(terbaru);
      setSisaDetik(0);
    } catch {
      const nextTimId = (sesi.giliranTimId % 4) + 1;
      setSesi((prev) => (prev ? { ...prev, giliranTimId: nextTimId } : prev));
      setGalat(null);
    } finally {
      setSedangProses(false);
    }
  };

  const handleTutupSoal = async () => {
    if (!sesi || sedangProses) return;
    setSedangProses(true);
    try {
      const res = await tutupSoalArena(sesi.id);
      setSesi(res.sesi);
      setSisaDetik(0);
      if (res.kunciJawaban) {
        setHasilJawab({
          benar: false,
          pesan: `Soal ditutup. Kunci jawaban yang benar adalah ${res.kunciJawaban}.`,
        });
      }
    } catch (err) {
      setGalat(err.message || "Gagal menutup soal.");
    } finally {
      setSedangProses(false);
    }
  };

  const handleResetPetak = async () => {
    if (!sesi || sedangProses) return;
    setSedangProses(true);
    setGalat(null);
    try {
      const terbaru = await resetArenaSesi(sesi.id);
      setSesi(terbaru);
      setSisaDetik(0);
      setHasilJawab({
        benar: true,
        pesan: "Petak sawah berhasil di-reset dan poin acak + soal baru sudah disiapkan!",
      });
    } catch (err) {
      setGalat(err.message || "Gagal mereset petak sawah.");
    } finally {
      setSedangProses(false);
    }
  };

  if (sedangMemuat && !sesi) {
    return <div className="loading-box">Memuat Papan Permainan Smartboard…</div>;
  }

  const timAktif = sesi?.tim?.find((t) => t.id === sesi.giliranTimId) || sesi?.tim?.[0];
  const durasiTotal = sesi?.soalAktif?.durasiDetik || 30;
  const persenTimer = Math.max(0, Math.min(100, (sisaDetik / durasiTotal) * 100));
  const warnaTimer = sisaDetik <= 8 ? "#dc2626" : sisaDetik <= 15 ? "#d97706" : "#16a34a";

  return (
    <div>
      {/* Bar Kontrol Sesi Smartboard */}
      <div className="card arena-topbar">
        <div>
          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 700 }}>
            LAYAR SMARTBOARD KELAS
          </div>
          <div style={{ fontSize: "1.15rem", fontWeight: 800 }}>
            {sesi?.judulSesi || "Arena Sawah Nusantara"}
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
          {daftarSesi && daftarSesi.length > 0 && (
            <select
              className="field-select"
              style={{ width: "auto" }}
              value={kodePinAktif}
              onChange={(e) => onPilihPin(e.target.value)}
              aria-label="Pilih Sesi Game"
            >
              {daftarSesi.map((s) => (
                <option key={s.id} value={s.kodePin}>
                  {formatKodePin(s.kodePin)} — {s.judulSesi}
                </option>
              ))}
            </select>
          )}

          <span className="pin-highlight">
            PIN: {formatKodePin(sesi?.kodePin || kodePinAktif)}
          </span>

          <button
            type="button"
            className="btn btn-outline"
            onClick={handleGantiGiliran}
            disabled={sedangProses || !sesi}
          >
            ⏭️ Ganti Giliran
          </button>

          <button
            type="button"
            className="btn btn-gold"
            onClick={handleResetPetak}
            disabled={sedangProses || !sesi}
          >
            🔄 Reset Petak Sawah
          </button>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => muatArena(true)}
            disabled={sedangProses}
          >
            ↻ Segarkan
          </button>
        </div>
      </div>

      {galat && (
        <div className="alert-error">
          <span>{galat}</span>
          <button type="button" className="btn btn-outline" onClick={() => muatArena(true)}>
            Coba lagi
          </button>
        </div>
      )}

      {hasilJawab && (
        <div className={hasilJawab.benar ? "alert-success" : "alert-error"}>
          <span>{hasilJawab.pesan}</span>
        </div>
      )}

      {sesi && (
        <div className="arena-layout">
          {/* Papan Permainan Grid 5x5 Sawah Nusantara */}
          <section className="papan-sawah-wrap">
            <div className="papan-sawah-header">
              <div>
                <strong style={{ fontSize: "1.05rem" }}>
                  🌾 Peta Sawah Nusantara (5×5)
                </strong>
                <div style={{ fontSize: "0.78rem", color: "#dcfce7" }}>
                  Klik petak sawah terbuka untuk memunculkan kuis • Tengah: Lumbung Ilmu (2× Poin)
                </div>
              </div>
              <span className="badge badge-gold">
                {sesi.petak.filter((p) => p.sudahDijawab && p.tipePetak !== "markas").length}/21
                Petak Terkuasai
              </span>
            </div>

            <div className="grid-5x5">
              {sesi.petak.map((petak) => {
                const adalahLumbung = petak.tipePetak === "lumbung_ilmu";
                const adalahMarkas = petak.tipePetak === "markas";
                const sedangAktif = sesi.petakAktif === petak.indeksPetak;
                const sudahDikuasai = petak.sudahDijawab && petak.pemilikTimId;

                const stylePetak =
                  adalahMarkas || sudahDikuasai
                    ? {
                        background: petak.pemilikWarna || "#15803d",
                        borderColor: "#ffffff",
                      }
                    : undefined;

                const kelas = [
                  "petak-tile",
                  adalahLumbung && !sudahDikuasai ? "lumbung" : "",
                  adalahMarkas ? "markas" : "",
                  sudahDikuasai && !adalahMarkas ? "dikuasai" : "",
                  sedangAktif ? "aktif" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                return (
                  <button
                    key={petak.indeksPetak}
                    type="button"
                    className={kelas}
                    style={stylePetak}
                    disabled={adalahMarkas || petak.sudahDijawab || sedangProses}
                    onClick={() => handleBukaPetak(petak)}
                    title={petak.namaPetak}
                  >
                    <span className="petak-badge">
                      {adalahMarkas
                        ? petak.pemilikIkon || "🚩"
                        : adalahLumbung
                        ? `2× (${petak.poinSoal * 2}p)`
                        : sudahDikuasai
                        ? petak.pemilikIkon || "✓"
                        : `${petak.poinSoal}p`}
                    </span>

                    <span className="petak-nama">{petak.namaPetak}</span>

                    <span style={{ fontSize: "0.66rem", fontWeight: 700, opacity: 0.9 }}>
                      {adalahMarkas
                        ? "Markas"
                        : sudahDikuasai
                        ? petak.pemilikNamaTim
                        : sedangAktif
                        ? "Dibuka!"
                        : adalahLumbung
                        ? "Lumbung"
                        : "Terbuka"}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Panel Kanan: Giliran Tim, Timer, Soal Aktif, Klasemen */}
          <div className="guru-stack">
            <section className="card">
              <div className="card-title">
                <span>⏱️ Giliran Tim & Timer</span>
                {timAktif && (
                  <span
                    className="badge"
                    style={{
                      background: timAktif.warna,
                      color: "#ffffff",
                      fontSize: "0.84rem",
                      padding: "5px 12px",
                    }}
                  >
                    {timAktif.ikon} {timAktif.namaTim}
                  </span>
                )}
              </div>

              {sesi.soalAktif ? (
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700 }}>
                    <span>Sisa Waktu Menjawab</span>
                    <span style={{ color: warnaTimer, fontSize: "1.1rem" }}>
                      {sisaDetik} detik
                    </span>
                  </div>
                  <div className="timer-bar-bg">
                    <div
                      className="timer-bar-fill"
                      style={{ width: `${persenTimer}%`, backgroundColor: warnaTimer }}
                    />
                  </div>
                </div>
              ) : (
                <p style={{ margin: 0, color: "var(--text-muted)", fontSize: "0.9rem" }}>
                  Menunggu guru memilih petak sawah untuk giliran{" "}
                  <strong>{timAktif?.namaTim}</strong>.
                </p>
              )}
            </section>

            <section className="card">
              <div className="card-title">
                <span>❓ Soal Kuis Arena</span>
                {sesi.soalAktif?.penggandaPoin > 1 && (
                  <span className="badge badge-gold">✨ Lumbung Ilmu 2× Poin</span>
                )}
              </div>

              {sesi.soalAktif ? (
                <div>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
                    <span className="badge badge-green">{sesi.soalAktif.mataPelajaran}</span>
                    <span className="badge badge-slate">{sesi.soalAktif.bab}</span>
                    <span className="badge badge-gold">
                      {sesi.soalAktif.poin * (sesi.soalAktif.penggandaPoin || 1)} Poin
                    </span>
                  </div>

                  <p style={{ fontWeight: 700, fontSize: "1.02rem", margin: "0 0 8px" }}>
                    {sesi.soalAktif.pertanyaan}
                  </p>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Siswa dapat menjawab cepat lewat HP (Mode Aplikasi Siswa), atau klik langsung di Smartboard:
                  </p>

                  <div className="arena-opsi-list">
                    {["A", "B", "C", "D"].map((huruf) => (
                      <button
                        key={huruf}
                        type="button"
                        className="arena-opsi-btn"
                        disabled={sedangProses}
                        onClick={() => handleJawabDariSmartboard(huruf)}
                      >
                        <span className="huruf-chip">{huruf}</span>
                        <span>{sesi.soalAktif[`pilihan${huruf}`]}</span>
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline"
                    style={{ width: "100%", marginTop: "10px" }}
                    onClick={handleTutupSoal}
                    disabled={sedangProses}
                  >
                    Tutup Soal & Tampilkan Kunci
                  </button>
                </div>
              ) : (
                <div
                  style={{
                    background: "#f8fafc",
                    border: "1px dashed #cbd5e1",
                    borderRadius: "12px",
                    padding: "18px",
                    textAlign: "center",
                    color: "var(--text-muted)",
                  }}
                >
                  Belum ada soal yang dibuka. Klik salah satu petak di papan 5×5 untuk memulai ronde!
                </div>
              )}
            </section>

            <section className="card">
              <h2 className="card-title">🏆 Klasemen Tim Real-Time</h2>
              <div className="klasemen-list">
                {sesi.klasemen.map((tim, index) => (
                  <div
                    key={tim.id}
                    className="klasemen-row"
                    style={{
                      borderLeft: `5px solid ${tim.warna}`,
                      background:
                        tim.id === sesi.giliranTimId ? "#f0fdf4" : "#ffffff",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <strong style={{ width: "22px", color: "var(--text-muted)" }}>
                        #{index + 1}
                      </strong>
                      <span style={{ fontSize: "1.2rem" }}>{tim.ikon}</span>
                      <div>
                        <div style={{ fontWeight: 700 }}>{tim.namaTim}</div>
                        <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                          {tim.jumlahPetak} petak dikuasai
                        </div>
                      </div>
                    </div>
                    <strong style={{ fontSize: "1.08rem", color: tim.warna }}>
                      {tim.skor} pts
                    </strong>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}

export default ArenaSmartboard;
