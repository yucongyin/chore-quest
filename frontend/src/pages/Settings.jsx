import { useState } from 'react';
import { Plus, Trash2, Edit2, Check, X } from 'lucide-react';
import { useApp } from '../store.jsx';
import { api } from '../api.js';

const AVATAR_OPTIONS = ['🧹','🦸','🧙','🧝','🧜','🧚','👷','🧑‍🍳','🧑‍🔬','🧑‍🚀','🐱','🐶','🦊','🐼','🦁'];
const COLOR_OPTIONS  = ['#6366f1','#ec4899','#10b981','#f59e0b','#3b82f6','#ef4444','#22c55e','#8b5cf6','#06b6d4','#f97316'];
const ICON_OPTIONS   = ['📋','🍳','🚿','🛏️','🛋️','🌿','🧺','🚗','🏠','🪟','🐾','🌊','⚡','🧊'];

function EditableRow({ item, onSave, onDelete, fields }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({ ...item });

  async function save() {
    await onSave(item.id, form);
    setEditing(false);
  }

  return (
    <div className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-quest-card group transition-colors">
      {editing ? (
        <>
          {fields.map(f => {
            if (f.type === 'emoji') return (
              <select key={f.key} value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                      className="input w-24 text-center text-lg">
                {(f.options || AVATAR_OPTIONS).map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            );
            if (f.type === 'color') return (
              <div key={f.key} className="flex flex-wrap gap-1.5 w-40">
                {COLOR_OPTIONS.map(c => (
                  <button key={c} type="button" onClick={() => setForm(x => ({ ...x, [f.key]: c }))}
                    className={`w-5 h-5 rounded-full border-2 transition-all ${form[f.key] === c ? 'border-white scale-110' : 'border-transparent'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            );
            return (
              <input key={f.key} className="input flex-1 text-sm"
                value={form[f.key]} onChange={e => setForm(x => ({ ...x, [f.key]: e.target.value }))}
                placeholder={f.placeholder || f.key}
              />
            );
          })}
          <button onClick={save}     className="btn-primary px-2 py-1.5"><Check size={14} /></button>
          <button onClick={() => setEditing(false)} className="btn-ghost px-2 py-1.5"><X size={14} /></button>
        </>
      ) : (
        <>
          <span className="text-xl w-8 text-center">{item.avatar || item.icon}</span>
          <span className="flex-1 text-sm font-medium text-slate-200">{item.name}</span>
          {item.color && (
            <span className="w-4 h-4 rounded-full border border-white/20 flex-shrink-0" style={{ backgroundColor: item.color }} />
          )}
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => { setForm({ ...item }); setEditing(true); }} className="btn-ghost p-1.5 rounded-md">
              <Edit2 size={13} />
            </button>
            <button onClick={() => onDelete(item.id)} className="btn-danger p-1.5 rounded-md">
              <Trash2 size={13} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Settings() {
  const { users, setUsers, categories, setCategories, addToast } = useApp();
  const [newUser, setNewUser] = useState({ name: '', avatar: '🧹', color: '#6366f1' });
  const [newCat,  setNewCat]  = useState({ name: '', icon: '📋', color: '#6366f1' });

  async function createUser() {
    if (!newUser.name.trim()) return addToast('Name required', 'error');
    const u = await api.users.create(newUser);
    setUsers(us => [...us, u]);
    setNewUser({ name: '', avatar: '🧹', color: '#6366f1' });
    addToast(`👤 ${u.name} joined the quest!`, 'success');
  }

  async function saveUser(id, data) {
    const u = await api.users.update(id, data);
    setUsers(us => us.map(x => x.id === id ? u : x));
    addToast('✅ Hero updated', 'success');
  }

  async function deleteUser(id) {
    if (!confirm('Remove this hero?')) return;
    await api.users.delete(id);
    setUsers(us => us.filter(x => x.id !== id));
    addToast('🗑️ Hero removed', 'warning');
  }

  async function createCat() {
    if (!newCat.name.trim()) return addToast('Name required', 'error');
    const c = await api.categories.create(newCat);
    setCategories(cs => [...cs, c]);
    setNewCat({ name: '', icon: '📋', color: '#6366f1' });
    addToast(`${c.icon} Category created!`, 'success');
  }

  async function deleteCat(id) {
    if (!confirm('Remove this category?')) return;
    await api.categories.delete(id);
    setCategories(cs => cs.filter(x => x.id !== id));
    addToast('🗑️ Category removed', 'warning');
  }

  return (
    <div className="space-y-8 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Settings</h1>
        <p className="text-sm text-quest-muted mt-0.5">Manage heroes and quest categories</p>
      </div>

      {/* ── Heroes ── */}
      <section className="card p-5">
        <h2 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <span className="text-xl">👥</span> Heroes
        </h2>

        <div className="space-y-1 mb-4">
          {users.map(u => (
            <EditableRow key={u.id} item={u}
              onSave={saveUser} onDelete={deleteUser}
              fields={[
                { key: 'avatar', type: 'emoji',  options: AVATAR_OPTIONS },
                { key: 'name',   type: 'text',   placeholder: 'Name' },
                { key: 'color',  type: 'color' },
              ]}
            />
          ))}
        </div>

        {/* Add new user */}
        <div className="border-t border-quest-border pt-4 flex flex-col gap-3">
          <p className="text-xs text-quest-muted uppercase tracking-wide">Add Hero</p>
          <div className="flex gap-2 flex-wrap">
            <select className="input w-16 text-center text-lg" value={newUser.avatar}
              onChange={e => setNewUser(u => ({ ...u, avatar: e.target.value }))}>
              {AVATAR_OPTIONS.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
            <input className="input flex-1 min-w-32" placeholder="Hero name…"
              value={newUser.name}
              onChange={e => setNewUser(u => ({ ...u, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && createUser()}
            />
            <div className="flex flex-wrap gap-1.5 items-center">
              {COLOR_OPTIONS.slice(0, 6).map(c => (
                <button key={c} type="button" onClick={() => setNewUser(u => ({ ...u, color: c }))}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${newUser.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button onClick={createUser} className="btn-primary px-3">
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="card p-5">
        <h2 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
          <span className="text-xl">🏷️</span> Quest Categories
        </h2>

        <div className="space-y-1 mb-4">
          {categories.map(c => (
            <div key={c.id} className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-quest-card group transition-colors">
              <span className="text-xl w-8 text-center">{c.icon}</span>
              <span className="flex-1 text-sm font-medium text-slate-200">{c.name}</span>
              <span className="w-4 h-4 rounded-full border border-white/20" style={{ backgroundColor: c.color }} />
              <button onClick={() => deleteCat(c.id)} className="btn-danger p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>

        <div className="border-t border-quest-border pt-4 flex flex-col gap-3">
          <p className="text-xs text-quest-muted uppercase tracking-wide">Add Category</p>
          <div className="flex gap-2 flex-wrap">
            <select className="input w-16 text-center text-lg" value={newCat.icon}
              onChange={e => setNewCat(c => ({ ...c, icon: e.target.value }))}>
              {ICON_OPTIONS.map(i => <option key={i} value={i}>{i}</option>)}
            </select>
            <input className="input flex-1 min-w-32" placeholder="Category name…"
              value={newCat.name}
              onChange={e => setNewCat(c => ({ ...c, name: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && createCat()}
            />
            <div className="flex flex-wrap gap-1.5 items-center">
              {COLOR_OPTIONS.slice(0, 6).map(c => (
                <button key={c} type="button" onClick={() => setNewCat(x => ({ ...x, color: c }))}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${newCat.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
            <button onClick={createCat} className="btn-primary px-3">
              <Plus size={14} /> Add
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
