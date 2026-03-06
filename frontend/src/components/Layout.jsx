import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, List, BarChart3, Users, Settings, Wifi, WifiOff, ChevronDown } from 'lucide-react';
import { useApp } from '../store.jsx';
import UserAvatar from './UserAvatar.jsx';
import Toasts from './Toast.jsx';

const nav = [
  { to: '/board',    label: 'Board',    icon: LayoutDashboard },
  { to: '/tickets',  label: 'Tickets',  icon: List },
  { to: '/reports',  label: 'Reports',  icon: BarChart3 },
  { to: '/team',     label: 'Team',     icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Layout({ children }) {
  const { connected, users, currentUser, selectUser } = useApp();

  return (
    <div className="flex flex-col min-h-dvh lg:flex-row">
      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden lg:flex flex-col w-56 bg-quest-surface border-r border-quest-border p-4 fixed h-full z-30">
        <div className="mb-8">
          <h1 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            🏰 <span className="bg-gradient-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-transparent">ChoreQuest</span>
          </h1>
          <p className="text-xs text-quest-muted mt-1">Level up your household</p>
        </div>

        <nav className="flex flex-col gap-1 flex-1">
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-quest-accent/20 text-violet-300 border border-quest-accent/30'
                    : 'text-quest-muted hover:text-slate-200 hover:bg-quest-card'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-quest-border pt-4 mt-4 space-y-3">
          {/* Current user picker */}
          <div>
            <p className="text-xs text-quest-muted mb-1 uppercase tracking-wide">Playing as</p>
            <select
              value={currentUser?.id || ''}
              onChange={e => selectUser(e.target.value ? +e.target.value : null)}
              className="w-full input text-xs py-1.5"
            >
              <option value="">— Guest —</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>
              ))}
            </select>
          </div>
          {currentUser && (
            <div className="flex items-center gap-2 px-1">
              <UserAvatar user={currentUser} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">{currentUser.name}</p>
                <p className="text-xs text-quest-muted">Lv.{currentUser.level} · {currentUser.xp} XP</p>
              </div>
            </div>
          )}
          {/* Connection status */}
          <div className={`flex items-center gap-2 text-xs px-1 ${connected ? 'text-emerald-400' : 'text-red-400'}`}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? 'Live' : 'Reconnecting…'}
          </div>
        </div>
      </aside>

      {/* ── Bottom nav (mobile) ── */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-quest-surface border-t border-quest-border z-30 flex">
        {nav.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-colors ${
                isActive ? 'text-violet-400' : 'text-quest-muted'
              }`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* ── Main ── */}
      <main className="flex-1 lg:ml-56 pb-20 lg:pb-0">
        {/* Top bar (mobile) */}
        <header className="lg:hidden sticky top-0 bg-quest-surface/90 backdrop-blur border-b border-quest-border px-4 py-3 flex items-center justify-between z-20">
          <h1 className="font-bold text-slate-100">🏰 ChoreQuest</h1>
          <div className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400' : 'bg-red-400'}`} />
        </header>
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>

      <Toasts />
    </div>
  );
}
