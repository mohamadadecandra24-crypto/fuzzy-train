import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import ArenaSmartboard from "../components/ArenaSmartboard";
import { TOKEN_KEY } from "./SmartboardLogin";

export default function SmartboardLive() {
  const { kodePin } = useParams();
  const [error, setError] = useState("");

  if (!sessionStorage.getItem(TOKEN_KEY)) {
    return <Navigate to="/smartboard" replace />;
  }

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
      setError("");
    } catch {
      setError("Mode layar penuh tidak tersedia di browser ini.");
    }
  };

  return (
    <main className="smartboard-shell smartboard-live-screen">
      <header className="smartboard-header">
        <div className="smartboard-brand">
          <span className="smartboard-brand-mark">A</span>
          <span>ASALink Arena</span>
        </div>
        <div className="smartboard-user">
          <Link className="smartboard-outline-button" to="/smartboard/home">Kembali ke sesi</Link>
          <button type="button" className="smartboard-primary-button" onClick={toggleFullscreen}>
            Layar penuh
          </button>
        </div>
      </header>
      {error && <p className="smartboard-error" role="alert">{error}</p>}
      <ArenaSmartboard kodePinAktif={decodeURIComponent(kodePin)} />
    </main>
  );
}
