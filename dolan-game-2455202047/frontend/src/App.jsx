import { BrowserRouter, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import BankSoal from "./pages/BankSoal";
import DolanGame from "./pages/Dolan";
import "./App.css";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/bank-soal" element={<BankSoal />} />
        <Route path="/dolan" element={<DolanGame />} />
      </Routes>
    </BrowserRouter>
  );
}