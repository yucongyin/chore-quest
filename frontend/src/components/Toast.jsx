import { X } from 'lucide-react';
import { useApp } from '../store.jsx';

const styles = {
  info:    'bg-quest-card border-quest-border text-slate-200',
  success: 'bg-emerald-950 border-emerald-500/40 text-emerald-200',
  error:   'bg-red-950 border-red-500/40 text-red-200',
  warning: 'bg-amber-950 border-amber-500/40 text-amber-200',
};

export default function Toasts() {
  const { toasts, removeToast } = useApp();
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl text-sm
                      animate-slide-up pointer-events-auto max-w-xs ${styles[t.type] || styles.info}`}
        >
          <span className="flex-1">{t.msg}</span>
          <button onClick={() => removeToast(t.id)} className="opacity-60 hover:opacity-100 flex-shrink-0">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
