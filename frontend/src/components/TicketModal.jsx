import { useState, useEffect } from 'react';
import { X, Trash2, Send, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { useApp } from '../store.jsx';
import { api } from '../api.js';
import UserAvatar from './UserAvatar.jsx';

const PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const STATUSES   = [{ v: 'todo', l: '📋 To Do' }, { v: 'in_progress', l: '⚙️ In Progress' }, { v: 'done', l: '✅ Done' }];
const SP_VALUES  = [1, 2, 3, 5, 8, 13];
const RECURRENCE = ['daily', 'weekly', 'monthly'];

export default function TicketModal({ ticket, onClose, onSaved, onDeleted }) {
  const { users, categories, currentUserId, addToast } = useApp();
  const isNew = !ticket?.id;

  const [form, setForm] = useState({
    title:        ticket?.title        || '',
    description:  ticket?.description  || '',
    status:       ticket?.status       || 'todo',
    priority:     ticket?.priority     || 'medium',
    category_id:  ticket?.category_id  || '',
    assignee_id:  ticket?.assignee_id  || '',
    story_points: ticket?.story_points || 1,
    due_date:     ticket?.due_date     || '',
    is_recurring: ticket?.is_recurring || 0,
    recurrence:   ticket?.recurrence   || 'weekly',
  });
  const [comments, setComments] = useState(ticket?.comments || []);
  const [comment, setComment]   = useState('');
  const [saving, setSaving]     = useState(false);

  useEffect(() => {
    if (ticket?.id) {
      api.tickets.get(ticket.id).then(t => setComments(t.comments || []));
    }
  }, [ticket?.id]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function handleSave() {
    if (!form.title.trim()) { addToast('Title is required', 'error'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        category_id:  form.category_id  || null,
        assignee_id:  form.assignee_id  || null,
        due_date:     form.due_date     || null,
        recurrence:   form.is_recurring ? form.recurrence : null,
      };
      const saved = isNew
        ? await api.tickets.create(payload)
        : await api.tickets.update(ticket.id, payload);
      addToast(isNew ? '✅ Quest created!' : '✏️ Quest updated!', 'success');
      onSaved(saved);
    } catch (e) {
      addToast(e.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this quest?')) return;
    await api.tickets.delete(ticket.id);
    addToast('🗑️ Quest deleted', 'warning');
    onDeleted(ticket.id);
  }

  async function handleComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    const c = await api.tickets.comment(ticket.id, { user_id: currentUserId, content: comment });
    setComments(cs => [...cs, c]);
    setComment('');
  }

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-quest-surface border border-quest-border rounded-t-2xl sm:rounded-2xl w-full sm:max-w-xl max-h-[92dvh] flex flex-col shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-quest-border">
          <h2 className="font-semibold text-slate-100">{isNew ? '⚔️ New Quest' : '✏️ Edit Quest'}</h2>
          <div className="flex items-center gap-2">
            {!isNew && (
              <button onClick={handleDelete} className="btn-danger p-1.5 rounded-lg">
                <Trash2 size={15} />
              </button>
            )}
            <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-5 py-4 space-y-4">
          {/* Title */}
          <input
            className="input text-base font-medium"
            placeholder="Quest title…"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            autoFocus
          />

          {/* Description */}
          <textarea
            className="input resize-none"
            placeholder="Description (optional)…"
            rows={3}
            value={form.description}
            onChange={e => set('description', e.target.value)}
          />

          {/* Row: Status + Priority */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-quest-muted mb-1">Status</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s.v} value={s.v}>{s.l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-quest-muted mb-1">Priority</label>
              <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
                {PRIORITIES.map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </select>
            </div>
          </div>

          {/* Row: Category + Assignee */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-quest-muted mb-1">Category</label>
              <select className="input" value={form.category_id} onChange={e => set('category_id', e.target.value)}>
                <option value="">None</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-quest-muted mb-1">Assignee</label>
              <select className="input" value={form.assignee_id} onChange={e => set('assignee_id', e.target.value)}>
                <option value="">Unassigned</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.avatar} {u.name}</option>)}
              </select>
            </div>
          </div>

          {/* Row: Story Points + Due Date */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-quest-muted mb-1">Story Points</label>
              <div className="flex gap-1.5 flex-wrap">
                {SP_VALUES.map(sp => (
                  <button key={sp} type="button"
                    onClick={() => set('story_points', sp)}
                    className={`w-9 h-9 rounded-lg text-sm font-bold border transition-all ${
                      form.story_points === sp
                        ? 'bg-quest-accent border-quest-accent text-white'
                        : 'bg-quest-card border-quest-border text-quest-muted hover:border-quest-accent/50'
                    }`}
                  >{sp}</button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs text-quest-muted mb-1">Due Date</label>
              <input
                type="date"
                className="input"
                value={form.due_date}
                onChange={e => set('due_date', e.target.value)}
              />
            </div>
          </div>

          {/* Recurring */}
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!!form.is_recurring}
                onChange={e => set('is_recurring', e.target.checked ? 1 : 0)}
                className="accent-violet-500 w-4 h-4"
              />
              <span className="text-sm text-slate-300">Recurring quest</span>
            </label>
            {form.is_recurring ? (
              <select className="input flex-1" value={form.recurrence} onChange={e => set('recurrence', e.target.value)}>
                {RECURRENCE.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
              </select>
            ) : null}
          </div>

          {/* Comments (only for existing tickets) */}
          {!isNew && (
            <div className="border-t border-quest-border pt-4">
              <p className="text-xs text-quest-muted uppercase tracking-wide mb-3">Comments</p>
              <div className="space-y-2 mb-3 max-h-32 overflow-y-auto">
                {comments.length === 0 && <p className="text-xs text-quest-muted italic">No comments yet.</p>}
                {comments.map(c => (
                  <div key={c.id} className="flex gap-2 text-sm">
                    <span className="text-base flex-shrink-0">{c.user_avatar || '👤'}</span>
                    <div>
                      <span className="font-medium text-slate-300 text-xs">{c.user_name || 'Guest'}</span>
                      <p className="text-slate-400">{c.content}</p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleComment} className="flex gap-2">
                <input
                  className="input flex-1 text-sm"
                  placeholder="Add a comment…"
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                />
                <button type="submit" className="btn-primary px-3 py-2">
                  <Send size={14} />
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-quest-border flex gap-3">
          <button onClick={onClose} className="btn-ghost flex-1">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
            {saving ? 'Saving…' : isNew ? '⚔️ Create Quest' : '💾 Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
