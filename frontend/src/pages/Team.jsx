import { useApp, getLevelTitle } from '../store.jsx';

const LEVEL_THRESHOLDS = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 5000];

function xpForLevel(level) { return LEVEL_THRESHOLDS[level - 1] || 0; }
function xpForNextLevel(level) { return LEVEL_THRESHOLDS[level] || Infinity; }

function LevelBar({ xp, level }) {
  const current = xpForLevel(level);
  const next    = xpForNextLevel(level);
  const pct     = next === Infinity ? 100 : Math.round((xp - current) / (next - current) * 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-quest-muted mb-1">
        <span>{xp} XP</span>
        {next !== Infinity && <span>{next} XP</span>}
      </div>
      <div className="h-2 bg-quest-border rounded-full overflow-hidden">
        <div className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

const RANK_EMOJIS = ['🥇','🥈','🥉'];
const STREAK_EMOJIS = (n) => n >= 30 ? '🔥🔥🔥' : n >= 14 ? '🔥🔥' : n >= 7 ? '🔥' : n >= 3 ? '⚡' : '';

export default function Team() {
  const { users } = useApp();
  const sorted = [...users].sort((a, b) => b.xp - a.xp);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Hero Hall</h1>
        <p className="text-sm text-quest-muted mt-0.5">Your household champions</p>
      </div>

      {/* Podium (top 3) */}
      {sorted.length >= 2 && (
        <div className="flex items-end justify-center gap-3 py-6">
          {/* 2nd */}
          {sorted[1] && (
            <div className="flex flex-col items-center gap-2 flex-1 max-w-[120px]">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl border-2 border-slate-400/40" style={{ background: sorted[1].color + '22' }}>
                {sorted[1].avatar}
              </div>
              <p className="text-sm font-medium text-slate-300 text-center truncate w-full text-center">{sorted[1].name}</p>
              <div className="w-full bg-slate-400/20 rounded-t-lg py-6 flex flex-col items-center gap-1">
                <span className="text-2xl">🥈</span>
                <span className="text-xs text-slate-400">{sorted[1].xp} XP</span>
              </div>
            </div>
          )}
          {/* 1st */}
          {sorted[0] && (
            <div className="flex flex-col items-center gap-2 flex-1 max-w-[140px]">
              <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl border-2 border-yellow-400/60 animate-glow" style={{ background: sorted[0].color + '33' }}>
                {sorted[0].avatar}
              </div>
              <p className="text-sm font-bold text-slate-200 text-center truncate w-full">{sorted[0].name}</p>
              <div className="w-full bg-yellow-400/20 rounded-t-lg py-10 flex flex-col items-center gap-1">
                <span className="text-3xl">🥇</span>
                <span className="text-xs text-yellow-300 font-medium">{sorted[0].xp} XP</span>
              </div>
            </div>
          )}
          {/* 3rd */}
          {sorted[2] && (
            <div className="flex flex-col items-center gap-2 flex-1 max-w-[120px]">
              <div className="w-14 h-14 rounded-full flex items-center justify-center text-2xl border-2 border-amber-600/40" style={{ background: sorted[2].color + '22' }}>
                {sorted[2].avatar}
              </div>
              <p className="text-sm font-medium text-slate-300 text-center truncate w-full">{sorted[2].name}</p>
              <div className="w-full bg-amber-600/20 rounded-t-lg py-4 flex flex-col items-center gap-1">
                <span className="text-xl">🥉</span>
                <span className="text-xs text-amber-600">{sorted[2].xp} XP</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Hero cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sorted.map((user, i) => (
          <div key={user.id} className="card p-5 relative overflow-hidden">
            {/* Rank badge */}
            <div className="absolute top-3 right-3 text-lg">{RANK_EMOJIS[i] || `#${i+1}`}</div>

            {/* Avatar + Name */}
            <div className="flex items-center gap-3 mb-4">
              <div className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl border-2 flex-shrink-0"
                   style={{ background: user.color + '22', borderColor: user.color + '55' }}>
                {user.avatar}
              </div>
              <div>
                <p className="font-bold text-slate-100">{user.name}</p>
                <p className="text-xs text-quest-muted">
                  Lv.{user.level} {getLevelTitle(user.level)}
                </p>
                {user.streak > 0 && (
                  <p className="text-xs text-amber-400 mt-0.5">
                    {STREAK_EMOJIS(user.streak)} {user.streak}-day streak
                  </p>
                )}
              </div>
            </div>

            {/* XP bar */}
            <LevelBar xp={user.xp} level={user.level} />

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 mt-4">
              <div className="text-center">
                <p className="text-lg font-bold text-violet-400">{user.xp}</p>
                <p className="text-xs text-quest-muted">XP</p>
              </div>
              <div className="text-center border-x border-quest-border">
                <p className="text-lg font-bold text-amber-400">{user.level}</p>
                <p className="text-xs text-quest-muted">Level</p>
              </div>
              <div className="text-center">
                <p className="text-lg font-bold text-emerald-400">{user.streak}</p>
                <p className="text-xs text-quest-muted">Streak</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {sorted.length === 0 && (
        <div className="text-center py-16 text-quest-muted">
          <p className="text-5xl mb-3">👥</p>
          <p className="font-medium text-slate-300">No heroes yet</p>
          <p className="text-sm mt-1">Add family members in Settings</p>
        </div>
      )}
    </div>
  );
}
