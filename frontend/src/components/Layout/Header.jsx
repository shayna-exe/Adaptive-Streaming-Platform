import { useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';
import { useWebSocket } from '../../hooks/useWebSocket';

const routeNames = {
  '/': 'Dashboard',
  '/player': 'Video Player',
  '/monitor': 'Network Monitor',
  '/experiments': 'Experiments',
  '/comparison': 'Comparison',
  '/analytics': 'Analytics',
  '/about': 'About',
};

export default function Header({ onMenu = () => {} }) {
  const location = useLocation();
  const { connected } = useWebSocket();
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const title = routeNames[location.pathname] || 'AdaptiveStream';

  return (
    <header className="bar flex h-16 shrink-0 items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenu}
          className="keycap flex h-9 w-9 items-center justify-center lg:hidden"
          aria-label="Open menu"
          aria-controls="sidebar"
        >
          <Menu size={18} />
        </button>
        <h2 className="text-xl font-semibold tracking-wide text-gray-50">{title}</h2>
        <span className="well hidden items-center px-2.5 py-1 text-xs font-medium text-gray-400 sm:inline-flex">
          Simulation mode
        </span>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center gap-2">
          <span className={`led ${connected ? 'led-on' : 'led-bad'}`} aria-hidden="true" />
          <span className="text-sm font-medium text-gray-300">{connected ? 'Live' : 'Offline'}</span>
        </div>
        <div className="well hidden px-3 py-1 font-mono text-sm text-green-300 sm:block" aria-label="Local time">
          {time.toLocaleTimeString()}
        </div>
      </div>
    </header>
  );
}
