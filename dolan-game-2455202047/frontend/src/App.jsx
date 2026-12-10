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
import "./App.css";

export default function App() {
  return (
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
      </Routes>
    </HashRouter>
  );
}