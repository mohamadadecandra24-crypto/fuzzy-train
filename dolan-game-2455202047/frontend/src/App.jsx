import { useEffect, useState } from "react";
import { HashRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import BankSoal from "./pages/BankSoal";
import DolanGame from "./pages/Dolan";
import FormSoal from "./pages/FormSoal";
import FormSesi from "./pages/FormSesi";
import KelasSiswa from "./pages/KelasSiswa";
import Laporan from "./pages/Laporan";
import Pengaturan from "./pages/Pengaturan";
import SmartboardLogin from "./pages/SmartboardLogin";
import SmartboardDashboard from "./pages/SmartboardDashboard";
import SmartboardLive from "./pages/SmartboardLive";
import AplikasiSiswa from "./pages/AplikasiSiswa";
import "./App.css";

export default function App() {
  const [showSplash, setShowSplash] = useState(() =>
    window.matchMedia("(max-width: 699px)").matches
  );

  useEffect(() => {
    if (!showSplash) return undefined;

    const timeoutId = window.setTimeout(() => setShowSplash(false), 2000);
    return () => window.clearTimeout(timeoutId);
  }, [showSplash]);

  return (
    <>
      {showSplash && (
        <div className="app-splash" role="status" aria-label="Memuat DOLAN">
          <div className="app-splash-decoration app-splash-decoration-top" aria-hidden="true" />
          <div className="app-splash-content">
            <div className="app-splash-logo" aria-hidden="true">
              <span className="app-splash-tile app-splash-tile-orange" />
              <span className="app-splash-tile app-splash-tile-star">★</span>
              <span className="app-splash-tile app-splash-tile-mint" />
              <span className="app-splash-tile app-splash-tile-lavender" />
            </div>
            <h1>DOLAN</h1>
            <p className="app-splash-tagline">Digital Olah Logika<br />Ajar Nusantara</p>
            <span className="app-splash-pill">Main sambil mikir</span>
          </div>
          <div className="app-splash-footer">
            <div className="app-splash-progress" aria-hidden="true">
              <span />
            </div>
            <div className="app-splash-university" aria-label="Logo UNUHA">
              Logo<br />UNUHA
            </div>
            <p>Dikembangkan oleh</p>
            <strong>Pendidikan Teknologi Informasi<br />Universitas Nurul Huda</strong>
          </div>
          <div className="app-splash-decoration app-splash-decoration-bottom" aria-hidden="true" />
        </div>
      )}
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/bank-soal" element={<BankSoal />} />
          <Route path="/soal/baru" element={<FormSoal />} />
          <Route path="/soal/:id/edit" element={<FormSoal />} />
          <Route path="/dolan" element={<DolanGame />} />
          <Route path="/sesi/baru" element={<FormSesi />} />
          <Route path="/kelas" element={<KelasSiswa />} />
          <Route path="/laporan" element={<Laporan />} />
          <Route path="/pengaturan" element={<Pengaturan />} />
          <Route path="/smartboard" element={<SmartboardLogin />} />
          <Route path="/smartboard/home" element={<SmartboardDashboard />} />
          <Route path="/smartboard/live/:kodePin" element={<SmartboardLive />} />
          <Route path="/siswa" element={<AplikasiSiswa />} />
        </Routes>
      </HashRouter>
    </>
  );
}