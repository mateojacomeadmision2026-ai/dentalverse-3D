import { useCallback, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HISTO_STRUCTURES, histoById, type HistoId } from '../../content/histology';
import { drawTissue, MAGNIFICATIONS, type Stain } from './microscope';
import { ToothSection } from './ToothSection';
import { PageHeader, Segmented } from '../../components/ui';
import { useProgress } from '../../store/progress';
import { refById } from '../../content/bibliography';

type Mode = 'explore' | 'practice';

export default function HistologyLab() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('estructura');
  const [sel, setSel] = useState<HistoId>((histoById(initial ?? '')?.id) ?? 'dentina');
  const [mode, setMode] = useState<Mode>('explore');
  const [target, setTarget] = useState<HistoId>(() => pickRandom());
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const addHisto = useProgress((s) => s.addHistoIdentified);
  const setLastVisited = useProgress((s) => s.setLastVisited);
  const s = histoById(sel)!;

  useEffect(() => { setLastVisited({ title: 'Laboratorio de histología', to: '/laboratorio/histologia' }); }, [setLastVisited]);

  const onSelect = (id: HistoId) => {
    if (mode === 'explore') { setSel(id); setParams({ estructura: id }, { replace: true }); return; }
    const ok = id === target;
    setScore((x) => ({ ok: x.ok + (ok ? 1 : 0), total: x.total + 1 }));
    if (ok) addHisto();
    setFeedback({ ok, text: ok ? `¡Correcto! Es ${histoById(target)!.name.toLowerCase()}.` : `No: has tocado ${histoById(id)!.name.toLowerCase()}. Busca ${histoById(target)!.name.toLowerCase()}.` });
    if (ok) { setSel(id); setTarget(pickRandom(target)); }
  };

  return (
    <div>
      <PageHeader eyebrow="Laboratorio 1" title="Histología dental"
        subtitle="Explora un corte longitudinal y observa cada tejido en el microscopio virtual. Los esquemas microscópicos se generan por computadora con fines didácticos; no son microfotografías."
        actions={<Segmented label="Modo" value={mode} onChange={(m) => { setMode(m); setFeedback(null); }} options={[{ value: 'explore', label: 'Explorar' }, { value: 'practice', label: 'Identificar' }]} />} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,380px)_1fr]">
        <div className="card p-4">
          {mode === 'practice' && (
            <div className="mb-3 rounded-2xl bg-accent/10 p-3 text-sm" role="status" aria-live="polite">
              <p className="font-semibold">Toca: <span className="text-accent">{histoById(target)!.name}</span></p>
              <p className="text-xs text-slate-500">Aciertos: {score.ok}/{score.total}</p>
              {feedback && <p className={`mt-1 ${feedback.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>{feedback.text}</p>}
            </div>
          )}
          <div className="h-[440px]"><ToothSection selected={mode === 'explore' ? sel : null} onSelect={onSelect} /></div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {HISTO_STRUCTURES.map((h) => (
              <button key={h.id} onClick={() => mode === 'explore' && onSelect(h.id)} disabled={mode === 'practice'}
                className={`chip !py-1 ${sel === h.id && mode === 'explore' ? '!bg-accent !text-white' : ''}`}>
                <span className="h-2.5 w-2.5 rounded-full border border-black/10" style={{ background: h.color }} />{h.name}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-5">
          <Microscope id={sel} />
          <div className="card space-y-3 p-5 animate-in" key={sel}>
            <h2 className="text-xl font-bold">{s.name}</h2>
            <p className="text-slate-700 dark:text-slate-300">{s.summary}</p>
            {s.composition && <p className="text-sm"><span className="font-semibold">Composición: </span>{s.composition}</p>}
            <div><p className="label mb-1">Características histológicas</p><ul className="list-disc space-y-1 pl-5 text-sm">{s.features.map((f) => <li key={f}>{f}</li>)}</ul></div>
            <div className="rounded-2xl bg-black/[0.03] p-3 text-sm dark:bg-white/5"><span className="font-semibold">Relevancia clínica: </span>{s.clinical}</div>
            <p className="text-xs text-slate-500">Referencias: {s.refs.map((r) => refById(r)?.title).join('; ')}.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function pickRandom(exclude?: HistoId): HistoId {
  const opts = HISTO_STRUCTURES.filter((h) => h.id !== exclude);
  return opts[Math.floor(Math.random() * opts.length)].id;
}

function Microscope({ id }: { id: HistoId }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [mag, setMag] = useState(1);
  const [stain, setStain] = useState<Stain>('he');
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const s = histoById(id)!;

  useEffect(() => { setPan({ x: 0, y: 0 }); }, [id]);

  const draw = useCallback(() => {
    const c = canvas.current, w = wrap.current;
    if (!c || !w) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = w.clientWidth, H = w.clientHeight;
    c.width = W * dpr; c.height = H * dpr;
    c.style.width = `${W}px`; c.style.height = `${H}px`;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const zoom = MAGNIFICATIONS[mag].zoom * 2;
    drawTissue(ctx, id, { x: pan.x, y: pan.y, zoom, w: W, h: H }, stain);
  }, [id, mag, stain, pan]);

  useEffect(() => {
    draw();
    const ro = new ResizeObserver(draw);
    if (wrap.current) ro.observe(wrap.current);
    return () => ro.disconnect();
  }, [draw]);

  const zoom = MAGNIFICATIONS[mag].zoom * 2;
  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 p-3 dark:border-white/10">
        <p className="font-semibold">Microscopio virtual · {s.name}</p>
        <div className="flex flex-wrap gap-2">
          <Segmented label="Tinción" value={stain} onChange={setStain} options={[{ value: 'he', label: 'H-E (descalcificado)' }, { value: 'ground', label: 'Por desgaste' }]} />
          <Segmented label="Aumento" value={String(mag)} onChange={(v) => setMag(Number(v))} options={MAGNIFICATIONS.map((m, i) => ({ value: String(i), label: m.label }))} />
        </div>
      </div>
      <div ref={wrap} className="relative h-[320px] cursor-grab touch-none active:cursor-grabbing sm:h-[380px]"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y }; }}
        onPointerMove={(e) => { const d = drag.current; if (d) setPan({ x: d.px - (e.clientX - d.x) / zoom, y: d.py - (e.clientY - d.y) / zoom }); }}
        onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)}
        onWheel={(e) => setMag((m) => Math.max(0, Math.min(MAGNIFICATIONS.length - 1, m + (e.deltaY < 0 ? 1 : -1))))}>
        <canvas ref={canvas} role="img" aria-label={`Esquema microscópico de ${s.name}: ${s.microscope}`} className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_80px_rgba(0,0,0,0.35)]" />
        <span className="chip glass absolute bottom-3 left-3">Esquema generado por computadora</span>
        {id === 'tubulos' && <span className="chip glass absolute right-3 top-3">↓ hacia la pulpa</span>}
        {id === 'odontoblastos' && <span className="chip glass absolute right-3 top-3">↑ predentina · ↓ pulpa</span>}
        {(id === 'cemento' || id === 'ligamento') && <span className="chip glass absolute right-3 top-3">{id === 'cemento' ? 'dentina · cemento · ligamento →' : 'cemento · ligamento · hueso →'}</span>}
      </div>
      <p className="p-3 text-sm text-slate-600 dark:text-slate-400">
        {s.microscope}
        {id === 'esmalte' && stain === 'he' && <strong className="mt-1 block text-slate-900 dark:text-white">En cortes descalcificados (H-E) el esmalte maduro se disuelve casi por completo y aparece como un espacio vacío. Cambia a «Por desgaste» para ver los prismas.</strong>}
      </p>
    </div>
  );
}
