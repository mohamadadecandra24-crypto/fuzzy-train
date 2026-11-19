import "./App.css";
import { useState, useEffect } from "react";
import { ambilMateri } from "./api/materi";
import DaftarMateri from "./components/DaftarMateri";

function App() {
  const [materi, setMateri] = useState([]);
  const [sedangMemuat, setSedangMemuat] = useState(true);
  const [galat, setGalat] = useState(null);

  const muatDataMateri = async () => {
    setSedangMemuat(true);
    setGalat(null);

    try {
      const hasil = await ambilMateri();
      const daftar = Array.isArray(hasil) ? hasil : hasil?.data ?? [];
      setMateri(daftar);
    } catch (err) {
      setGalat(err.message || "Terjadi kesalahan saat mengambil data materi.");
    } finally {
      setSedangMemuat(false);
    }
  };

  useEffect(() => {
    muatDataMateri();
  }, []);

  return (
    <div style={{ maxWidth: "800px", margin: "0 auto", padding: "24px" }}>
      <h1>Arsip Materi</h1>

      {/* 1. Keadaan Memuat */}
      {sedangMemuat && <p>Memuat…</p>}

      {/* 2. Keadaan Galat + Tombol Coba lagi */}
      {!sedangMemuat && galat && (
        <div
          style={{
            border: "1px solid #e53e3e",
            backgroundColor: "#fff5f5",
            color: "#c53030",
            padding: "16px",
            borderRadius: "8px",
            marginBottom: "16px",
          }}
        >
          <p style={{ margin: "0 0 12px 0" }}>{galat}</p>
          <button onClick={muatDataMateri}>Coba lagi</button>
        </div>
      )}

      {/* 3. Keadaan Daftar Kosong */}
      {!sedangMemuat && !galat && materi.length === 0 && (
        <p>Belum ada materi</p>
      )}

      {/* Keadaan Data Berhasil Dimuat */}
      {!sedangMemuat && !galat && materi.length > 0 && (
        <DaftarMateri materi={materi} />
      )}
    </div>
  );
}

export default App;