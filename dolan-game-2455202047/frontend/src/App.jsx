import { useEffect, useState } from "react";
import "./App.css";
import { ambilDaftarSesi, formatKodePin } from "./api/game";
import DashboardGuru from "./components/DashboardGuru";
import ArenaSmartboard from "./components/ArenaSmartboard";
import AplikasiSiswa from "./components/AplikasiSiswa";

const MODE_LIST = [
  { id: "guru", label: "1. Dashboard Guru" },
  { id: "smartboard", label: "2. Arena Smartboard" },
  { id: "siswa", label: "3. Aplikasi Siswa" },
];

function App() {
  const [modeAktif, setModeAktif] = useState("guru");
  const [kodePinAktif, setKodePinAktif] = useState("615207");
  const [daftarSesi, setDaftarSesi] = useState([]);

  const muatDaftarSesi = async () => {
    try {
      const hasil = await ambilDaftarSesi();
      const daftar = Array.isArray(hasil) ? hasil : [];
      setDaftarSesi(daftar);
      if (daftar.length > 0 && !daftar.some((s) => s.kodePin === kodePinAktif)) {
        setKodePinAktif(daftar[0].kodePin);
      }
    } catch {
      // Penanganan error detail ditangani oleh komponen aktif
    }
  };

  useEffect(() => {
    let batal = false;
    ambilDaftarSesi()
      .then((hasil) => {
        if (batal) return;
        const daftar = Array.isArray(hasil) ? hasil : [];
        setDaftarSesi(daftar);
        if (daftar.length > 0) {
          setKodePinAktif((prev) =>
            daftar.some((s) => s.kodePin === prev) ? prev : daftar[0].kodePin
          );
        }
      })
      .catch(() => {
        // Penanganan error detail ditangani oleh komponen aktif
      });
    return () => {
      batal = true;
    };
  }, []);

  const bukaSmartboardDenganPin = (kodePin) => {
    setKodePinAktif(kodePin);
    setModeAktif("smartboard");
  };

  return (
    <div className="dolan-shell">
      <header className="dolan-header">
        <div className="dolan-header-inner">
          <div className="dolan-brand">
            <div className="dolan-logo" aria-hidden="true">
              🌾
            </div>
            <div>
              <h1>DOLAN</h1>
              <p>Digital Olah Logika Ajar Nusantara • Main sambil mikir</p>
            </div>
          </div>

          <nav className="dolan-nav" aria-label="Pilih mode DOLAN">
            {MODE_LIST.map((mode) => (
              <button
                key={mode.id}
                type="button"
                className={`dolan-tab ${modeAktif === mode.id ? "aktif" : ""}`}
                onClick={() => setModeAktif(mode.id)}
              >
                {mode.label}
              </button>
            ))}
          </nav>

          <div className="dolan-pin-pill" title="Kode PIN Sesi Aktif">
            PIN Arena: {formatKodePin(kodePinAktif)}
          </div>
        </div>
      </header>

      <main className="dolan-main">
        {modeAktif === "guru" && (
          <DashboardGuru
            onSesiDibuat={(sesiBaru) => {
              setKodePinAktif(sesiBaru.kodePin);
              muatDaftarSesi();
            }}
            onBukaSmartboard={bukaSmartboardDenganPin}
          />
        )}

        {modeAktif === "smartboard" && (
          <ArenaSmartboard
            kodePinAktif={kodePinAktif}
            daftarSesi={daftarSesi}
            onPilihPin={(pin) => setKodePinAktif(pin)}
          />
        )}

        {modeAktif === "siswa" && (
          <AplikasiSiswa kodePinDefault={kodePinAktif} />
        )}
      </main>
    </div>
  );
}

export default App;
