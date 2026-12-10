import { useRef, useState } from 'react';
import { useOdontogram } from '../../store/odontogram';
import { useProgress } from '../../store/progress';
import * as O from '../../lib/odontogram';
import { toothName, type Dentition } from '../../lib/fdi';
import { OdontogramChart } from './OdontogramChart';
import { PageHeader, Modal, download, readFile, Disclaimer, Segmented } from '../../components/ui';
import { Icon } from '../../components/Icon';

type Tool = { kind: 'surface'; value: O.SurfaceCondition | null } | { kind: 'select' };

export default function OdontogramPage() {
  const { chart, apply, undo, past, reset, load, rename } = useOdontogram();
  const addEdit = useProgress((s) => s.addOdontogramEdit);
  const [tool, setTool] = useState<Tool>({ kind: 'surface', value: 'caries' });
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const summary = O.summarize(chart);

  const run = (fn: (o: O.Odontogram) => O.Odontogram) => {
    try {
      if (apply(fn)) addEdit();
      setError(null);
    } catch (e) { setError((e as Error).message); }
  };

  const onSurface = (fdi: number, s: O.Surface) => {
    setSelected(fdi);
    if (tool.kind !== 'surface') return;
    const current = O.getTooth(chart, fdi).surfaces[s];
    // Volver a tocar con la misma condición la elimina (alternar).
    const value = tool.value !== null && current === tool.value ? null : tool.value;
    run((o) => O.setSurface(o, fdi, s, value));
  };

  const onImport = async (f: File) => {
    try { load(O.importOdontogram(await readFile(f))); setError(null); }
    catch (e) { setError((e as Error).message); }
  };

  const findings = Object.entries(chart.teeth).sort(([a], [b]) => Number(a) - Number(b));

  return (
    <div>
      <PageHeader eyebrow="Herramienta clínica educativa" title="Odontograma digital"
        subtitle="Registro por superficies con numeración FDI. Los datos se guardan solo en este dispositivo; usa siempre pacientes ficticios."
        actions={<div className="no-print flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={undo} disabled={!past.length}><Icon name="undo" size={16} /> Deshacer</button>
          <button className="btn-secondary" onClick={() => download(`odontograma-${chart.patient.replace(/\W+/g, '-').toLowerCase()}.json`, O.exportOdontogram(chart))}><Icon name="download" size={16} /> JSON</button>
          <button className="btn-secondary" onClick={() => fileRef.current?.click()}><Icon name="upload" size={16} /> Importar</button>
          <button className="btn-secondary" onClick={() => window.print()}><Icon name="print" size={16} /> Imprimir</button>
          <button className="btn-primary" onClick={() => setNewOpen(true)}>Nuevo</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) onImport(f); e.target.value = ''; }} />
        </div>} />

      {error && <div role="alert" className="no-print mb-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">{error}</div>}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="card print-area min-w-0 p-4 sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <label className="label" htmlFor="patient">Paciente ficticio</label>
              <input id="patient" className="input mt-1 block !w-72 max-w-full font-semibold" value={chart.patient} onChange={(e) => rename(e.target.value)} />
            </div>
            <div className="text-right text-xs text-slate-500">
              <p>Dentición: {chart.dentition === 'permanent' ? 'permanente' : chart.dentition === 'primary' ? 'temporal' : 'mixta'}</p>
              <p>Actualizado: {new Date(chart.updatedAt).toLocaleString('es')}</p>
            </div>
          </div>

          <div className="no-print mb-4 space-y-2">
            <p className="label">Herramienta de superficie (toca una superficie; vuelve a tocar para quitar)</p>
            <div className="flex flex-wrap gap-2">
              {O.SURFACE_CONDITIONS.map((c) => (
                <button key={c.id} onClick={() => setTool({ kind: 'surface', value: c.id })} aria-pressed={tool.kind === 'surface' && tool.value === c.id}
                  className={`chip !py-1.5 !pl-1.5 !pr-3 ${tool.kind === 'surface' && tool.value === c.id ? 'ring-2 ring-accent' : ''}`}>
                  <span className="h-4 w-4 rounded-full" style={{ background: c.color }} />{c.label}
                </button>
              ))}
              <button onClick={() => setTool({ kind: 'surface', value: null })} aria-pressed={tool.kind === 'surface' && tool.value === null} className={`chip !py-1.5 ${tool.kind === 'surface' && tool.value === null ? 'ring-2 ring-accent' : ''}`}><Icon name="x" size={14} /> Borrar</button>
              <button onClick={() => setTool({ kind: 'select' })} aria-pressed={tool.kind === 'select'} className={`chip !py-1.5 ${tool.kind === 'select' ? 'ring-2 ring-accent' : ''}`}>Solo seleccionar</button>
            </div>
          </div>

          <OdontogramChart chart={chart} selected={selected} onSurface={onSurface} onTooth={setSelected} />

          <div className="mt-5 grid gap-3 sm:grid-cols-4">
            <Metric k="Superficies cariadas" v={summary.caries} />
            <Metric k="Restauraciones" v={summary.restorations} />
            <Metric k="CPO-D (permanentes)" v={summary.cpod.total} hint={`C ${summary.cpod.c} · P ${summary.cpod.p} · O ${summary.cpod.o}`} />
            <Metric k="ceo-d (temporales)" v={summary.ceod.total} hint={`c ${summary.ceod.c} · e ${summary.ceod.e} · o ${summary.ceod.o}`} />
          </div>

          <Legend />

          {/* Tabla de hallazgos (visible también al imprimir) */}
          <div className="mt-6">
            <p className="label mb-2">Registro de hallazgos</p>
            {findings.length === 0 ? <p className="text-sm text-slate-500">Sin hallazgos registrados.</p> : (
              <table className="w-full text-left text-sm">
                <thead><tr className="text-xs text-slate-500"><th className="py-1">Diente</th><th>Estado</th><th>Superficies</th><th>Nota</th></tr></thead>
                <tbody>
                  {findings.map(([k, r]) => (
                    <tr key={k} className="border-t border-black/5 dark:border-white/10">
                      <td className="py-1.5 font-semibold">{k}</td>
                      <td>{O.statusLabel(r.status)}</td>
                      <td>{Object.entries(r.surfaces).map(([s, c]) => `${O.surfaceCode(Number(k), s as O.Surface)}: ${O.conditionLabel(c!)}`).join(' · ') || '—'}</td>
                      <td className="text-slate-500">{r.note ?? ''}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          <p className="mt-4 hidden text-xs print:block">DentalVerse 3D · Odontograma educativo de paciente ficticio · {new Date().toLocaleDateString('es')}</p>
        </div>

        <aside className="no-print space-y-4">
          {selected !== null ? <ToothPanel fdi={selected} run={run} /> : (
            <div className="card p-5 text-sm text-slate-600 dark:text-slate-400">Toca el número de un diente para cambiar su estado (ausente, corona, endodoncia, implante…), añadir notas y ver su historial.</div>
          )}
          <div className="card p-5">
            <p className="mb-2 font-semibold">Historial de modificaciones</p>
            {chart.history.length === 0 ? <p className="text-sm text-slate-500">Todavía no hay cambios.</p> : (
              <ol className="max-h-80 space-y-2 overflow-auto text-sm">
                {chart.history.slice(0, 60).map((h) => (
                  <li key={h.id} className="rounded-xl bg-black/[0.03] p-2 dark:bg-white/5">
                    <span className="font-semibold">{h.fdi}</span> · {h.description}
                    <span className="block text-[11px] text-slate-500">{new Date(h.at).toLocaleString('es')}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
          <Disclaimer>Herramienta educativa. No es un sistema de historia clínica ni cumple requisitos legales de registro sanitario. No introduzcas datos de personas reales.</Disclaimer>
        </aside>
      </div>

      <NewChartModal open={newOpen} onClose={() => setNewOpen(false)} onCreate={(p, d) => { reset(p, d); setSelected(null); setNewOpen(false); }} />
    </div>
  );
}

function Metric({ k, v, hint }: { k: string; v: number; hint?: string }) {
  return <div className="rounded-2xl bg-black/[0.03] p-3 dark:bg-white/5"><p className="text-[11px] text-slate-500">{k}</p><p className="text-2xl font-bold">{v}</p>{hint && <p className="text-[11px] text-slate-500">{hint}</p>}</div>;
}

function Legend() {
  return (
    <details className="mt-5 rounded-2xl bg-black/[0.03] p-3 text-sm dark:bg-white/5" open>
      <summary className="cursor-pointer font-semibold">Leyenda de símbolos</summary>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {O.SURFACE_CONDITIONS.map((c) => <div key={c.id} className="flex items-center gap-2"><span className="h-4 w-4 rounded" style={{ background: c.color }} />{c.label} <span className="text-xs text-slate-500">({c.kind === 'lesion' ? 'lesión' : 'restauración'})</span></div>)}
        {O.TOOTH_STATUSES.filter((s) => s.id !== 'sano').map((s) => <div key={s.id} className="flex items-center gap-2"><span className="w-8 text-center font-bold" style={{ color: s.color }}>{s.symbol}</span>{s.label}</div>)}
      </div>
      <p className="mt-3 text-xs text-slate-500">Convención usada: rojo = patología/tratamiento pendiente; azul = tratamiento existente. Las convenciones de colores y símbolos varían entre países e instituciones.</p>
    </details>
  );
}

function ToothPanel({ fdi, run }: { fdi: number; run: (fn: (o: O.Odontogram) => O.Odontogram) => void }) {
  const chart = useOdontogram((s) => s.chart);
  const rec = O.getTooth(chart, fdi);
  const [note, setNote] = useState(rec.note ?? '');
  const hist = chart.history.filter((h) => h.fdi === fdi).slice(0, 10);
  const blocked = rec.status === 'ausente' || rec.status === 'implante' || rec.status === 'puente-pontico';
  return (
    <div className="card space-y-3 p-5 animate-in" key={fdi}>
      <div><p className="label">Diente {fdi}</p><p className="font-bold">{toothName(fdi)}</p></div>
      <label className="block text-sm"><span className="mb-1 block font-medium">Estado general</span>
        <select className="input" value={rec.status} onChange={(e) => run((o) => O.setStatus(o, fdi, e.target.value as O.ToothStatus))}>
          {O.TOOTH_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
      </label>
      <div className="space-y-2">
        {O.SURFACES.map((s) => (
          <label key={s} className="flex items-center gap-2 text-sm">
            <span className="w-24 shrink-0">{O.surfaceLabel(fdi, s)} ({O.surfaceCode(fdi, s)})</span>
            <select className="input !py-1" disabled={blocked} value={rec.surfaces[s] ?? ''} onChange={(e) => run((o) => O.setSurface(o, fdi, s, (e.target.value || null) as O.SurfaceCondition | null))}>
              <option value="">Sin registro</option>
              {O.SURFACE_CONDITIONS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </label>
        ))}
      </div>
      <label className="block text-sm"><span className="mb-1 block font-medium">Nota</span>
        <textarea className="input min-h-16" value={note} onChange={(e) => setNote(e.target.value)} onBlur={() => run((o) => O.setNote(o, fdi, note))} placeholder="Observaciones…" />
      </label>
      <button className="btn-secondary w-full" onClick={() => { setNote(''); run((o) => O.clearTooth(o, fdi)); }}><Icon name="reset" size={16} /> Restablecer diente</button>
      {hist.length > 0 && <div><p className="label mb-1">Historial del diente</p><ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">{hist.map((h) => <li key={h.id}>{h.description}</li>)}</ul></div>}
    </div>
  );
}

function NewChartModal({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (p: string, d: Dentition | 'mixed') => void }) {
  const [name, setName] = useState('Paciente ficticio');
  const [d, setD] = useState<Dentition | 'mixed'>('permanent');
  return (
    <Modal open={open} onClose={onClose} title="Nuevo odontograma">
      <p className="mb-3 text-sm text-slate-500">Se reemplazará el odontograma actual. Exporta antes el JSON si deseas conservarlo.</p>
      <label className="mb-3 block text-sm"><span className="mb-1 block font-medium">Nombre ficticio</span><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label>
      <Segmented label="Dentición" value={d} onChange={setD} options={[{ value: 'permanent', label: 'Permanente' }, { value: 'primary', label: 'Temporal' }, { value: 'mixed', label: 'Mixta' }]} />
      <div className="mt-5 flex justify-end gap-2"><button className="btn-secondary" onClick={onClose}>Cancelar</button><button className="btn-primary" onClick={() => onCreate(name.trim() || 'Paciente ficticio', d)}>Crear</button></div>
    </Modal>
  );
}
