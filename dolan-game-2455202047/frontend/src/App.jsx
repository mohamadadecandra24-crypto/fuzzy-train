import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import BankSoal from "./pages/BankSoal";
import DolanGame from "./pages/Dolan";
import FormSoal from "./pages/FormSoal";
import FormSesi from "./pages/FormSesi";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bank-soal" element={<BankSoal />} />
        <Route path="/soal/baru" element={<FormSoal />} />
        <Route path="/soal/:id/edit" element={<FormSoal />} />
        <Route path="/dolan" element={<DolanGame />} />
        <Route path="/sesi/baru" element={<FormSesi />} />
      </Routes>
    </BrowserRouter>
  );
}