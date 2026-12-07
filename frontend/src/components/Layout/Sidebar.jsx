import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PlaySquare, Activity, FlaskConical, GitCompare, BarChart2, Info, X } from 'lucide-react';
import { useWebSocket } from '../../hooks/useWebSocket';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/player', label: 'Video Player', icon: PlaySquare },
  { to: '/monitor', label: 'Network Monitor', icon: Activity },
  { to: '/experiments', label: 'Experiments', icon: FlaskConical },
  { to: '/comparison', label: 'Comparison', icon: GitCompare },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/about', label: 'About', icon: Info },
];

export default function Sidebar({ open = false, onClose = () => {} }) {
  const { connected } = useWebSocket();

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}

      <aside
        id="sidebar"
        className={`rail fixed inset-y-0 left-0 z-40 w-64 flex flex-col transform transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-3 p-4 border-b border-black/60">
          <div className="flex items-center gap-3">
            <span className="keycap flex h-9 w-9 items-center justify-center text-green-400">
              <Activity size={18} aria-hidden="true" />
            </span>
            <h1 className="text-lg font-bold tracking-wide text-gray-50">AdaptiveStream</h1>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden rounded-md p-1.5 text-gray-400 hover:text-white"
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-4">
          <div className="well inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-300">
            <span className="led led-on" aria-hidden="true" />
            Simulation mode
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4" aria-label="Main">
          <ul className="space-y-1.5 px-3">
            {navItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-black/70 bg-gradient-to-b from-black/50 to-black/20 text-green-300 shadow-[inset_0_2px_5px_rgba(0,0,0,0.6)]'
                        : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-gray-100'
                    }`
                  }
                >
                  <Icon size={18} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-black/60 p-4 text-xs">
          <div className="flex items-center gap-2 text-gray-400">
            <span className={`led ${connected ? 'led-on' : 'led-bad'}`} aria-hidden="true" />
            <span>{connected ? 'Connected to backend' : 'Disconnected'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
