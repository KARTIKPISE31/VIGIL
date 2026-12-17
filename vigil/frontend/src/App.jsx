import { Link, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Game from './pages/Game.jsx';
import Results from './pages/Results.jsx';
import Recovery from './pages/Recovery.jsx';

export default function App() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site">
        <Link to="/" className="mark">VIGIL</Link>
        <nav aria-label="Main">
          <NavLink to="/recovery">Recovery drill</NavLink>
        </nav>
      </header>
      <main id="main" className="wrap">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/play" element={<Game />} />
          <Route path="/results" element={<Results />} />
          <Route path="/recovery" element={<Recovery />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="site">
        VIGIL is a practice game. Every name, number and link in it is made up, and it never asks for real personal details.
      </footer>
    </>
  );
}
