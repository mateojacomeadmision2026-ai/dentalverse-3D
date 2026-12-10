import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { search } from '../lib/search';
import { Icon } from './Icon';

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const results = useMemo(() => search(q), [q]);

  useEffect(() => {
    if (open) { setQ(''); setActive(0); setTimeout(() => input.current?.focus(), 10); }
  }, [open]);

  if (!open) return null;
  const go = (to: string) => { navigate(to); onClose(); };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/40 p-4 pt-[10vh] backdrop-blur-sm" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Buscador global" className="card animate-in w-full max-w-xl overflow-hidden" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-black/5 px-4 py-3 dark:border-white/10">
          <Icon name="search" className="text-slate-400" />
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
              if (e.key === 'Enter' && results[active]) go(results[active].to);
            }}
            placeholder="Buscar dientes (p. ej. 36), lecciones, casos, tejidos…" className="w-full bg-transparent text-base outline-none" aria-label="Término de búsqueda" />
          <kbd className="chip hidden sm:inline-flex">Esc</kbd>
        </div>
        <ul className="max-h-[55vh] overflow-auto p-2" role="listbox">
          {q && results.length === 0 && <li className="p-4 text-sm text-slate-500">Sin resultados para «{q}».</li>}
          {!q && <li className="p-4 text-sm text-slate-500">Escribe para buscar en todo DentalVerse. Atajo: <kbd className="chip">⌘K</kbd> / <kbd className="chip">Ctrl K</kbd></li>}
          {results.map((r, i) => (
            <li key={r.id} role="option" aria-selected={i === active}>
              <button onMouseEnter={() => setActive(i)} onClick={() => go(r.to)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ${i === active ? 'bg-accent/10' : ''}`}>
                <span className="chip shrink-0">{r.kind}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{r.title}</span>
                  <span className="block truncate text-xs text-slate-500">{r.subtitle}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
