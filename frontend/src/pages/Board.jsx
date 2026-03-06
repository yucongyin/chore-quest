import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  DndContext, DragOverlay, PointerSensor, useSensor, useSensors, closestCenter,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { api } from '../api.js';
import socket from '../socket.js';
import TicketCard from '../components/TicketCard.jsx';
import TicketModal from '../components/TicketModal.jsx';

const COLUMNS = [
  { id: 'todo',        label: '📋 To Do',       color: 'border-indigo-500/40 bg-indigo-500/5' },
  { id: 'in_progress', label: '⚙️ In Progress',  color: 'border-amber-500/40  bg-amber-500/5'  },
  { id: 'done',        label: '✅ Done',          color: 'border-emerald-500/40 bg-emerald-500/5' },
];

function celebrate() {
  confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors: ['#7c3aed','#a78bfa','#10b981','#fbbf24'] });
}

export default function Board() {
  const [tickets, setTickets]   = useState([]);
  const [modal, setModal]       = useState(null); // null | 'new' | ticket object
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const load = useCallback(() => api.tickets.list().then(setTickets), []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const onCreated  = (t) => setTickets(ts => [t, ...ts.filter(x => x.id !== t.id)]);
    const onUpdated  = (t) => setTickets(ts => ts.map(x => x.id === t.id ? t : x));
    const onDeleted  = ({ id }) => setTickets(ts => ts.filter(x => x.id !== id));
    socket.on('ticket:created', onCreated);
    socket.on('ticket:updated', onUpdated);
    socket.on('ticket:deleted', onDeleted);
    return () => {
      socket.off('ticket:created', onCreated);
      socket.off('ticket:updated', onUpdated);
      socket.off('ticket:deleted', onDeleted);
    };
  }, []);

  function byStatus(status) {
    return tickets.filter(t => t.status === status);
  }

  // Drag handlers
  function onDragStart({ active }) { setActiveId(active.id); }

  async function onDragEnd({ active, over }) {
    setActiveId(null);
    if (!over) return;
    const ticket = tickets.find(t => t.id === active.id);
    const target = tickets.find(t => t.id === over.id);
    if (!ticket || !target || ticket.status === target.status) return;
    const newStatus = target.status;
    // Optimistic update
    setTickets(ts => ts.map(t => t.id === ticket.id ? { ...t, status: newStatus } : t));
    if (newStatus === 'done') celebrate();
    await api.tickets.update(ticket.id, { ...ticket, status: newStatus });
  }

  function onDragOver({ active, over }) {
    if (!over) return;
    // Allow dropping onto column containers (string IDs)
    if (typeof over.id === 'string' && COLUMNS.find(c => c.id === over.id)) {
      const ticket = tickets.find(t => t.id === active.id);
      if (ticket && ticket.status !== over.id) {
        setTickets(ts => ts.map(t => t.id === active.id ? { ...t, status: over.id } : t));
      }
    }
  }

  const activeTicket = tickets.find(t => t.id === activeId);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Quest Board</h1>
          <p className="text-sm text-quest-muted mt-0.5">{tickets.length} active quest{tickets.length !== 1 ? 's' : ''}</p>
        </div>
        <button onClick={() => setModal('new')} className="btn-primary">
          <Plus size={16} /> New Quest
        </button>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragOver={onDragOver}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map(col => {
            const colTickets = byStatus(col.id);
            return (
              <div key={col.id} className={`border rounded-xl p-3 flex flex-col gap-2 min-h-[200px] ${col.color}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-semibold text-slate-300">{col.label}</span>
                  <span className="text-xs bg-quest-card border border-quest-border rounded-full px-2 py-0.5 text-quest-muted">
                    {colTickets.length}
                  </span>
                </div>
                <SortableContext items={colTickets.map(t => t.id)} strategy={verticalListSortingStrategy}>
                  {colTickets.map(t => (
                    <TicketCard key={t.id} ticket={t} onClick={() => setModal(t)} />
                  ))}
                </SortableContext>
                {colTickets.length === 0 && (
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-xs text-quest-muted/50 italic">Drag quests here</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <DragOverlay>
          {activeTicket && (
            <div className="rotate-2 opacity-90 w-64 pointer-events-none">
              <TicketCard ticket={activeTicket} onClick={() => {}} dragging />
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {modal && (
        <TicketModal
          ticket={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={(t) => { setModal(null); }}
          onDeleted={(id) => { setTickets(ts => ts.filter(x => x.id !== id)); setModal(null); }}
        />
      )}
    </div>
  );
}
