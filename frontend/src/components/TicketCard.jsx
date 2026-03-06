import { Calendar, MessageSquare, Repeat, Flame } from 'lucide-react';
import { format, isPast, parseISO } from 'date-fns';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import UserAvatar from './UserAvatar.jsx';

const PRIORITY_CLASS = {
  urgent: 'tag-urgent',
  high:   'tag-high',
  medium: 'tag-medium',
  low:    'tag-low',
};

const POINTS_COLOR = {
  1: 'text-slate-400', 2: 'text-slate-400', 3: 'text-blue-400',
  5: 'text-violet-400', 8: 'text-amber-400', 13: 'text-red-400',
};

export default function TicketCard({ ticket, onClick, dragging = false }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: ticket.id });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const isOverdue = ticket.due_date && ticket.status !== 'done' && isPast(parseISO(ticket.due_date));
  const assignee  = ticket.assignee_id
    ? { id: ticket.assignee_id, name: ticket.assignee_name, avatar: ticket.assignee_avatar, color: ticket.assignee_color }
    : null;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={`card p-3 cursor-pointer hover:border-quest-accent/50 transition-all duration-200
                  group select-none ${isDragging ? 'opacity-50 rotate-1 scale-95' : 'hover:translate-y-[-1px] hover:shadow-lg hover:shadow-black/40'}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <p className={`text-sm font-medium leading-snug flex-1 ${ticket.status === 'done' ? 'line-through text-quest-muted' : 'text-slate-200'}`}>
          {ticket.title}
        </p>
        <span className={`text-sm font-bold flex-shrink-0 ${POINTS_COLOR[ticket.story_points] || 'text-slate-400'}`}>
          {ticket.story_points}SP
        </span>
      </div>

      {/* Category + Priority */}
      <div className="flex items-center gap-2 flex-wrap mb-2">
        {ticket.category_icon && (
          <span className="text-xs text-quest-muted">
            {ticket.category_icon} {ticket.category_name}
          </span>
        )}
        <span className={PRIORITY_CLASS[ticket.priority] || 'badge bg-quest-border text-quest-muted'}>
          {ticket.priority}
        </span>
        {ticket.is_recurring ? (
          <span className="badge bg-violet-500/20 text-violet-300 border border-violet-500/30">
            <Repeat size={10} /> repeat
          </span>
        ) : null}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          {assignee && <UserAvatar user={assignee} size="xs" />}
          {ticket.due_date && (
            <span className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-400' : 'text-quest-muted'}`}>
              {isOverdue && <Flame size={10} />}
              <Calendar size={10} />
              {format(parseISO(ticket.due_date), 'MMM d')}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
