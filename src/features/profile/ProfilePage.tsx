import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useProgress, exportProgress } from '../../store/progress';
import { useSettings, type Theme, type MotionPref } from '../../store/settings';
import { computeBadges, moduleProgress, overallProgress } from '../../lib/badges';
import { AREAS, MODULES, moduleById } from '../../content/curriculum';
import { PageHeader, ProgressRing, ProgressBar, Segmented, Modal, download, readFile } from '../../components/ui';
import { resolveQuality, type QualityPref } from '../../lib/device';

export default function ProfilePage() {
  const p = useProgress();
  const st = useSettings();
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const badges = computeBadges(p);
  const notes = Object.entries(p.notes);

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Perfil académico" title="Mi progreso" subtitle="Todo se guarda localmente en este navegador. Exporta una copia para trasladarla a otro dispositivo." />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-5">
          <div className="card flex flex-wrap items-center gap-6 p-5">
            <ProgressRing value={overallProgress(p)} size={96} stroke={9} />
            <div className="grid flex-1 grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <S k="Lecciones" v={p.completedLessons.length} />
              <S k="Cuestionarios aprobados" v={Object.values(p.quizScores).filter((x) => x >= 70).length} />
              <S k="Casos" v={Object.keys(p.caseResults).length} />
              <S k="Notas" v={notes.length} />
            </div>
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-bold">Progreso por área</h2>
            <div className="space-y-3">
              {AREAS.map((a) => {
                const mods = MODULES.filter((m) => m.areaId === a.id);
                if (!mods.length) return null;
                const v = Math.round(mods.reduce((s, m) => s + moduleProgress(p, m.id), 0) / mods.length);
                return <div key={a.id}><div className="mb-1 flex justify-between text-sm"><span>{a.icon} {a.title}</span><span className="text-slate-500">{v}%</span></div><ProgressBar value={v} /></div>;
              })}
            </div>
          </div>
          <div className="card p-5">
            <h2 className="mb-3 font-bold">Insignias</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {badges.map((b) => (
                <div key={b.id} className={`rounded-2xl p-3 text-center ${b.earned ? 'bg-accent/10' : 'bg-black/[0.03] opacity-50 grayscale dark:bg-white/5'}`} title={b.description}>
                  <div className="text-3xl" aria-hidden>{b.icon}</div>
                  <p className="mt-1 text-sm font-semibold">{b.title}</p>
                  <p className="text-[11px] text-slate-500">{b.earned ? 'Obtenida' : b.description}</p>
                </div>
              ))}
            </div>
          </div>
          {notes.length > 0 && (
            <div className="card p-5">
              <h2 className="mb-3 font-bold">Mis notas</h2>
              <ul className="space-y-3">
                {notes.map(([k, t]) => { const [mid, lid] = k.split('/'); const m = moduleById(mid); const l = m?.lessons.find((x) => x.id === lid); return (
                  <li key={k} className="rounded-xl bg-black/[0.03] p-3 text-sm dark:bg-white/5"><Link to={`/academia/modulo/${mid}/${lid}`} className="font-semibold text-accent">{l?.title ?? k}</Link><p className="mt-1 whitespace-pre-wrap text-slate-600 dark:text-slate-300">{t}</p></li>); })}
              </ul>
            </div>
          )}
        </div>
        <aside className="space-y-5">
          <div className="card space-y-4 p-5">
            <h2 className="font-bold">Ajustes</h2>
            <Row label="Tema"><Segmented label="Tema" value={st.theme} onChange={(v: Theme) => st.setTheme(v)} options={[{ value: 'system', label: 'Sistema' }, { value: 'light', label: 'Claro' }, { value: 'dark', label: 'Oscuro' }]} /></Row>
            <Row label="Movimiento"><Segmented label="Movimiento" value={st.motion} onChange={(v: MotionPref) => st.setMotion(v)} options={[{ value: 'system', label: 'Sistema' }, { value: 'reduce', label: 'Reducido' }, { value: 'full', label: 'Completo' }]} /></Row>
            <Row label={`Calidad 3D (actual: ${resolveQuality(st.quality)})`}><Segmented label="Calidad 3D" value={st.quality} onChange={(v: QualityPref) => st.setQuality(v)} options={[{ value: 'auto', label: 'Auto' }, { value: 'low', label: 'Baja' }, { value: 'medium', label: 'Media' }, { value: 'high', label: 'Alta' }]} /></Row>
            <Row label="Nivel de explicaciones"><Segmented label="Nivel" value={st.detail} onChange={st.setDetail} options={[{ value: 'basic', label: 'Básico' }, { value: 'intermediate', label: 'Intermedio' }, { value: 'advanced', label: 'Avanzado' }]} /></Row>
            <button className="btn-ghost !px-0" onClick={() => st.setOnboarded(false)}>Ver el tutorial de nuevo</button>
          </div>
          <div className="card space-y-3 p-5">
            <h2 className="font-bold">Copia de seguridad</h2>
            <button className="btn-secondary w-full" onClick={() => download('dentalverse-progreso.json', exportProgress())}>Exportar progreso (JSON)</button>
            <button className="btn-secondary w-full" onClick={() => fileRef.current?.click()}>Importar progreso</button>
            <input ref={fileRef} type="file" accept=".json,application/json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { p.importProgress(await readFile(f)); setMsg('Progreso importado.'); } catch (err) { setMsg((err as Error).message); } e.target.value = ''; }} />
            <button className="btn w-full bg-red-500/10 text-red-600" onClick={() => setConfirm(true)}>Borrar progreso</button>
            {msg && <p className="text-sm" role="status">{msg}</p>}
          </div>
        </aside>
      </div>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="¿Borrar todo el progreso?">
        <p className="text-sm text-slate-600 dark:text-slate-300">Se eliminarán lecciones completadas, puntuaciones, casos, notas e insignias de este dispositivo. Esta acción no se puede deshacer.</p>
        <div className="mt-4 flex justify-end gap-2"><button className="btn-secondary" onClick={() => setConfirm(false)}>Cancelar</button><button className="btn bg-red-600 text-white" onClick={() => { p.reset(); setConfirm(false); setMsg('Progreso borrado.'); }}>Borrar</button></div>
      </Modal>
    </div>
  );
}

function S({ k, v }: { k: string; v: number }) { return <div><p className="text-2xl font-bold">{v}</p><p className="text-xs text-slate-500">{k}</p></div>; }
function Row({ label, children }: { label: string; children: React.ReactNode }) { return <div><p className="mb-1.5 text-sm font-medium">{label}</p>{children}</div>; }
