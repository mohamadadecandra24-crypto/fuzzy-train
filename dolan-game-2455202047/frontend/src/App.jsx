import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
// Sesuaikan nama file komponen game DOLAN yang ada di folder src/pages/ kamu
import DolanGame from './pages/Dolan';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dolan" element={<DolanGame />} />
      </Routes>
    </Router>
  );
}

export default App;