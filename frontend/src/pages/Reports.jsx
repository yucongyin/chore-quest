import { useState, useEffect } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { api } from '../api.js';

const PERIOD_OPTIONS = [
  { key: 'weekly',  label: '7 Days' },
  { key: 'monthly', label: '30 Days' },
  { key: 'annual',  label: '12 Months' },
];

const CHART_COLORS = ['#7c3aed','#ec4899','#10b981','#f59e0b','#3b82f6','#ef4444','#22c55e','#64748b'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-quest-card border border-quest-border rounded-lg p-3 text-sm shadow-xl">
      <p className="text-quest-muted mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">
          {p.name}: {p.value}
        </p>
      ))}
    </div>
  );
};

function StatCard({ label, value, sub, icon, color = 'text-violet-400' }) {
  return (
    <div className="card p-4">
      <p className="text-3xl mb-1">{icon}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-sm font-medium text-slate-300 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-quest-muted mt-0.5">{sub}</p>}
    </div>
  );
}

export default function Reports() {
  const [period, setPeriod]   = useState('monthly');
  const [data, setData]       = useState(null);
  const [overview, setOv]     = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([api.reports[period](), api.reports.overview()]).then(([d, ov]) => {
      setData(d);
      setOv(ov);
      setLoading(false);
    });
  }, [period]);

  const timelineLabel = period === 'weekly' ? 'date' : period === 'monthly' ? 'week_start' : 'month';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Quest Reports</h1>
          <p className="text-sm text-quest-muted mt-0.5">Track your household heroes</p>
        </div>
        <div className="flex gap-1 bg-quest-card border border-quest-border rounded-lg p-1">
          {PERIOD_OPTIONS.map(o => (
            <button key={o.key}
              onClick={() => setPeriod(o.key)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
                period === o.key
                  ? 'bg-quest-accent text-white'
                  : 'text-quest-muted hover:text-slate-200'
              }`}
            >{o.label}</button>
          ))}
        </div>
      </div>

      {/* Overview cards */}
      {overview && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon="📊" label="Total Quests" value={overview.total} color="text-violet-400" />
          <StatCard icon="✅" label="Completed" value={overview.done} color="text-emerald-400" sub={`${overview.total ? Math.round(overview.done/overview.total*100) : 0}% done`} />
          <StatCard icon="⚡" label="This Week" value={overview.thisWeek} color="text-amber-400" sub="completed" />
          <StatCard icon="🔥" label="Overdue" value={overview.overdue} color={overview.overdue > 0 ? 'text-red-400' : 'text-emerald-400'} sub="need attention" />
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48 text-quest-muted">
          <span className="text-4xl animate-spin">⚙️</span>
        </div>
      ) : data && (
        <>
          {/* Timeline chart */}
          <div className="card p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">
              Quests Completed Over Time
            </h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={data.timeline} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey={timelineLabel} tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} allowDecimals={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="completed" name="Completed" fill="#7c3aed" radius={[4,4,0,0]} />
                <Bar dataKey="points" name="Points" fill="#10b981" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* By Hero */}
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">Hero Leaderboard</h2>
              {data.byUser.length === 0 ? (
                <p className="text-quest-muted text-sm text-center py-8">No completed quests yet</p>
              ) : (
                <div className="space-y-3">
                  {data.byUser.map((u, i) => (
                    <div key={u.id} className="flex items-center gap-3">
                      <span className="text-lg w-6 text-center">{['🥇','🥈','🥉'][i] || `#${i+1}`}</span>
                      <span className="text-xl">{u.avatar}</span>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-sm font-medium text-slate-200 truncate">{u.name}</span>
                          <span className="text-xs text-quest-muted">{u.points} SP</span>
                        </div>
                        <div className="h-1.5 bg-quest-border rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${data.byUser[0].points ? (u.points / data.byUser[0].points * 100) : 0}%`,
                              backgroundColor: CHART_COLORS[i % CHART_COLORS.length],
                            }}
                          />
                        </div>
                        <p className="text-xs text-quest-muted mt-0.5">{u.completed} quests</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* By Category */}
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">By Category</h2>
              {data.byCategory.length === 0 ? (
                <p className="text-quest-muted text-sm text-center py-8">No data yet</p>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={data.byCategory} dataKey="completed" nameKey="name" cx="50%" cy="50%" outerRadius={75} label={({ name, icon }) => `${icon} ${name}`}>
                      {data.byCategory.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* By Priority */}
          {data.byPriority.length > 0 && (
            <div className="card p-5">
              <h2 className="text-sm font-semibold text-slate-300 mb-4 uppercase tracking-wide">By Priority</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {['urgent','high','medium','low'].map(p => {
                  const entry = data.byPriority.find(x => x.priority === p);
                  const colors = { urgent:'text-red-400 bg-red-500/10 border-red-500/20', high:'text-orange-400 bg-orange-500/10 border-orange-500/20', medium:'text-yellow-400 bg-yellow-500/10 border-yellow-500/20', low:'text-green-400 bg-green-500/10 border-green-500/20' };
                  return (
                    <div key={p} className={`border rounded-xl p-3 ${colors[p]}`}>
                      <p className="text-xl font-bold">{entry?.completed || 0}</p>
                      <p className="text-xs mt-0.5 capitalize">{p}</p>
                      <p className="text-xs opacity-70">{entry?.points || 0} pts</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
