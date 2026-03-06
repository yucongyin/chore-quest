import { useState, useEffect, useCallback } from 'react';
import { Plus, Search, Filter, ArrowUpDown, Calendar, Flame } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import { api } from '../api.js';
import socket from '../socket.js';
import { useApp } from '../store.jsx';
import TicketModal from '../components/TicketModal.jsx';
import UserAvatar from '../components/UserAvatar.jsx';

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };
const STATUS_LABEL = { todo: '📋 To Do', in_progress: '⚙️ In Progress', done: '✅ Done' };

export default function Tickets() {
  const { users, categories } = useApp();
  const [tickets, setTickets] = useState([]);
  const [modal, setModal]     = useState(null);
  const [search, setSearch]   = useState('');
  const [filters, setFilters] = useState({ status: '', assignee_id: '', category_id: '', priority: '' });
  const [sort, setSort]       = useState('created_desc');
  const [showFilters, setShowFilters] = useState(false);

  const load = useCallback(() => {
    const q = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.tickets.list(q).then(setTickets);
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const onCreated = (t) => setTickets(ts => [t, ...ts.filter(x => x.id !== t.id)]);
    const onUpdated = (t) => setTickets(ts => ts.map(x => x.id === t.id ? t : x));
    const onDeleted = ({ id }) => setTickets(ts => ts.filter(x => x.id !== id));
    socket.on('ticket:created', onCreated);
    socket.on('ticket:updated', onUpdated);
    socket.on('ticket:deleted', onDeleted);
    return () => {
      socket.off('ticket:created', onCreated);
      socket.off('ticket:updated', onUpdated);
      socket.off('ticket:deleted', onDeleted);
    };
  }, []);

  const displayed = tickets
    .filter(t => !search || t.title.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sort === 'created_desc') return new Date(b.created_at) - new Date(a.created_at);
      if (sort === 'created_asc')  return new Date(a.created_at) - new Date(b.created_at);
      if (sort === 'priority')     return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sort === 'points_desc')  return b.story_points - a.story_points;
      if (sort === 'due')          return (a.due_date || 'z') < (b.due_date || 'z') ? -1 : 1;
      return 0;
    });

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">All Quests</h1>
          <p className="text-sm text-quest-muted mt-0.5">{displayed.length} quest{displayed.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary">
          <Plus size={16} /> New Quest
        </button>
      </div>

      {/* Search & Filter bar */}
      <div className="flex gap-2 mb-4 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-quest-muted" />
          <input
            className="input pl-8"
            placeholder="Search quests…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <button onClick={() => setShowFilters(f => !f)}
          className={`btn-ghost border ${showFilters ? 'border-quest-accent text-violet-400' : 'border-quest-border'}`}>
          <Filter size={14} /> Filters
        </button>
        <select className="input w-auto" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="created_desc">Newest first</option>
          <option value="created_asc">Oldest first</option>
          <option value="priority">Priority</option>
          <option value="points_desc">Most points</option>
          <option value="due">Due date</option>
        </select>
      </div>

      {showFilters && (
        <div className="card p-4 mb-4 grid grid-cols-2 md:grid-cols-4 gap-3 animate-slide-up">
          <select className="input" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
            <option value="">All statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select className="input" value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
            <option value="">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <select className="input" value={filters.assignee_id} onChange={e => setFilter('assignee_id', e.target.value)}>
            <option value="">All heroes</option>
            {users.map(u => <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>)}
          </select>
          <select className="input" value={filters.category_id} onChange={e => setFilter('category_id', e.target.value)}>
            <option value="">All categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
          </select>
        </div>
      )}

      {/* Table */}
      <div className="card overflow-hidden">
        {displayed.length === 0 ? (
          <div className="text-center py-16 text-quest-muted">
            <p className="text-4xl mb-3">🏰</p>
            <p className="font-medium text-slate-300">No quests found</p>
            <p className="text-sm mt-1">Create a new quest to get started!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-quest-border text-quest-muted text-xs uppercase tracking-wide">
                  <th className="text-left px-4 py-3">Title</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Category</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-left px-4 py-3">Priority</th>
                  <th className="text-center px-4 py-3">SP</th>
                  <th className="text-left px-4 py-3 hidden sm:table-cell">Assignee</th>
                  <th className="text-left px-4 py-3 hidden lg:table-cell">Due</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((t, i) => {
                  const assignee = t.assignee_id
                    ? { id: t.assignee_id, name: t.assignee_name, avatar: t.assignee_avatar, color: t.assignee_color }
                    : null;
                  const isOverdue = t.due_date && t.status !== 'done' && isPast(parseISO(t.due_date));
                  return (
                    <tr key={t.id}
                      onClick={() => setModal(t)}
                      className={`border-b border-quest-border/50 hover:bg-quest-card cursor-pointer transition-colors
                                  ${i % 2 === 0 ? '' : 'bg-quest-surface/50'}`}
                    >
                      <td className="px-4 py-3">
                        <span className={t.status === 'done' ? 'line-through text-quest-muted' : 'text-slate-200 font-medium'}>
                          {t.title}
                        </span>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell text-quest-muted">
                        {t.category_icon} {t.category_name}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge ${t.status === 'todo' ? 'tag-todo' : t.status === 'in_progress' ? 'tag-progress' : 'tag-done'}`}>
                          {STATUS_LABEL[t.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`badge tag-${t.priority}`}>{t.priority}</span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-quest-muted">{t.story_points}</td>
                      <td className="px-4 py-3 hidden sm:table-cell">
                        {assignee ? <UserAvatar user={assignee} size="xs" showName /> : <span className="text-quest-muted/50">—</span>}
                      </td>
                      <td className="px-4 py-3 hidden lg:table-cell">
                        {t.due_date ? (
                          <span className={`flex items-center gap-1 ${isOverdue ? 'text-red-400' : 'text-quest-muted'}`}>
                            {isOverdue && <Flame size={12} />}
                            {format(parseISO(t.due_date), 'MMM d, yyyy')}
                          </span>
                        ) : <span className="text-quest-muted/50">—</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <TicketModal
          ticket={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
          onDeleted={(id) => { setTickets(ts => ts.filter(x => x.id !== id)); setModal(null); }}
        />
      )}
    </div>
  );
}
