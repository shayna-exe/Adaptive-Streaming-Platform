import { useEffect, useState } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import Dashboard from './pages/Dashboard';
import VideoPlayerPage from './pages/VideoPlayerPage';
import NetworkMonitor from './pages/NetworkMonitor';
import Experiments from './pages/Experiments';
import Comparison from './pages/Comparison';
import Analytics from './pages/Analytics';
import About from './pages/About';

function App() {
  // On phones the sidebar is a drawer that opens from the header.
  const [navOpen, setNavOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setNavOpen(false); }, [pathname]);

  return (
    <div className="flex h-screen text-gray-100 overflow-hidden">
      <Sidebar open={navOpen} onClose={() => setNavOpen(false)} />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header onMenu={() => setNavOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/player" element={<VideoPlayerPage />} />
            <Route path="/monitor" element={<NetworkMonitor />} />
            <Route path="/experiments" element={<Experiments />} />
            <Route path="/comparison" element={<Comparison />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
