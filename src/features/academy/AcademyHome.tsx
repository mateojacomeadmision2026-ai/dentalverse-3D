import { Link, useSearchParams } from 'react-router-dom';
import { AREAS, ITINERARIES, MODULES, moduleById, areaById } from '../../content/curriculum';
import { useProgress } from '../../store/progress';
import { moduleProgress } from '../../lib/badges';
import { PageHeader, ProgressBar } from '../../components/ui';

const LEVEL_LABEL = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' } as const;

export default function AcademyHome() {
  const [params, setParams] = useSearchParams();
  const area = params.get('area');
  const p = useProgress();
  const mods = area ? MODULES.filter((m) => m.areaId === area) : MODULES;

  return (
    <div className="space-y-8">
      <PageHeader eyebrow="Universidad virtual" title="Academia"
        subtitle="Itinerarios de aprendizaje progresivos con lecciones, cuestionarios y exámenes acumulativos. Estos itinerarios son autoformativos y no constituyen una acreditación universitaria oficial." />

      <section className="grid gap-4 md:grid-cols-3">
        {ITINERARIES.map((it, i) => {
          const v = Math.round(it.moduleIds.reduce((s, id) => s + moduleProgress(p, id), 0) / it.moduleIds.length);
          return (
            <div key={it.id} className="card flex flex-col p-5 animate-in" style={{ animationDelay: `${i * 60}ms` }}>
              <p className="label">Nivel {i + 1}</p>
              <h2 className="mt-1 text-lg font-bold">{it.title}</h2>
              <p className="mt-1 flex-1 text-sm text-slate-500">{it.description}</p>
              <ol className="my-3 space-y-1 text-sm">
                {it.moduleIds.map((id, k) => {
                  const m = moduleById(id)!;
                  const done = moduleProgress(p, id) === 100;
                  return <li key={id}><Link to={`/academia/modulo/${id}`} className="flex items-center gap-2 hover:text-accent"><span className={`grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold ${done ? 'bg-emerald-500 text-white' : 'bg-black/5 dark:bg-white/10'}`}>{done ? '✓' : k + 1}</span>{m.title}</Link></li>;
                })}
              </ol>
              <ProgressBar value={v} />
              <div className="mt-3 flex items-center justify-between">
                <span className="text-xs text-slate-500">{v}% · examen: {p.examScores[it.id] !== undefined ? `${p.examScores[it.id]}%` : 'pendiente'}</span>
                <Link to={`/academia/examen/${it.id}`} className="btn-ghost !px-2 text-xs">Examen acumulativo</Link>
              </div>
            </div>
          );
        })}
      </section>

      <section>
        <div className="mb-4 flex flex-wrap gap-2" role="toolbar" aria-label="Filtrar por área">
          <button className={`chip !px-3 !py-1.5 ${!area ? '!bg-accent !text-white' : ''}`} onClick={() => setParams({})}>Todas</button>
          {AREAS.map((a) => (
            <button key={a.id} className={`chip !px-3 !py-1.5 ${area === a.id ? '!bg-accent !text-white' : ''}`} onClick={() => setParams({ area: a.id })}>{a.icon} {a.title}</button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mods.map((m) => {
            const a = areaById(m.areaId)!;
            const v = moduleProgress(p, m.id);
            return (
              <Link key={m.id} to={`/academia/modulo/${m.id}`} className="card group flex flex-col p-5 transition hover:-translate-y-1">
                <div className="mb-3 flex items-center justify-between">
                  <span className="chip" style={{ background: `${a.color}22`, color: a.color }}>{a.icon} {a.title}</span>
                  <span className="text-xs text-slate-500">{LEVEL_LABEL[m.level]}</span>
                </div>
                <h3 className="font-bold">{m.title}</h3>
                <p className="mt-1 flex-1 text-sm text-slate-500">{m.description}</p>
                <p className="mt-3 text-xs text-slate-500">{m.lessons.length} lecciones · {m.quiz.length} preguntas · {m.lessons.reduce((s, l) => s + l.minutes, 0)} min</p>
                <div className="mt-2"><ProgressBar value={v} /></div>
              </Link>
            );
          })}
        </div>
        {area && mods.length === 0 && <p className="text-sm text-slate-500">Esta área todavía no tiene módulos.</p>}
      </section>
    </div>
  );
}
