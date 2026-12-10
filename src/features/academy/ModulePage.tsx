import { Link, useParams } from 'react-router-dom';
import { moduleById, areaById, lessonKey } from '../../content/curriculum';
import { useProgress } from '../../store/progress';
import { moduleProgress } from '../../lib/badges';
import { PageHeader, ProgressRing } from '../../components/ui';
import { Quiz } from '../../components/Quiz';
import { Icon } from '../../components/Icon';
import { refById } from '../../content/bibliography';

export default function ModulePage() {
  const { moduleId = '' } = useParams();
  const m = moduleById(moduleId);
  const p = useProgress();
  if (!m) return <div className="card p-6">Módulo no encontrado. <Link className="btn-ghost" to="/academia">Volver</Link></div>;
  const a = areaById(m.areaId)!;
  const refs = [...new Set(m.lessons.flatMap((l) => l.refs))].map(refById).filter(Boolean);

  return (
    <div className="space-y-6">
      <Link to="/academia" className="btn-ghost !px-0"><Icon name="back" size={16} /> Academia</Link>
      <PageHeader eyebrow={`${a.icon} ${a.title} · ${m.level}`} title={m.title} subtitle={m.description} actions={<ProgressRing value={moduleProgress(p, m.id)} size={64} />} />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <div className="card divide-y divide-black/5 dark:divide-white/10">
            {m.lessons.map((l, i) => {
              const done = p.completedLessons.includes(lessonKey(m.id, l.id));
              return (
                <Link key={l.id} to={`/academia/modulo/${m.id}/${l.id}`} className="flex items-center gap-4 p-4 transition hover:bg-black/[0.02] dark:hover:bg-white/5">
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold ${done ? 'bg-emerald-500 text-white' : 'bg-accent/10 text-accent'}`}>{done ? '✓' : i + 1}</span>
                  <div className="flex-1"><p className="font-semibold">{l.title}</p><p className="text-xs text-slate-500">{l.minutes} min · {l.keyPoints.length} ideas clave</p></div>
                  <Icon name="chevron" size={18} className="text-slate-400" />
                </Link>
              );
            })}
          </div>
          <div className="card p-5">
            <Quiz title="Cuestionario del módulo" questions={m.quiz} onFinish={(r) => p.recordQuiz(m.id, r.percent)} />
            {p.quizScores[m.id] !== undefined && <p className="mt-3 text-xs text-slate-500">Mejor resultado guardado: {p.quizScores[m.id]}%</p>}
          </div>
        </div>
        <aside className="space-y-4">
          {m.practice && (
            <Link to={m.practice.to} className="card block bg-gradient-to-br from-sky-500 to-blue-600 p-5 !text-white">
              <p className="text-xs font-semibold uppercase tracking-wider opacity-80">Práctica</p>
              <p className="mt-1 text-lg font-bold">{m.practice.label}</p>
            </Link>
          )}
          <div className="card p-5">
            <p className="mb-2 font-semibold">Bibliografía del módulo</p>
            <ul className="space-y-2 text-sm">
              {refs.map((r) => <li key={r!.id} className="text-slate-600 dark:text-slate-400"><span className="font-medium text-slate-900 dark:text-slate-100">{r!.authors}.</span> <i>{r!.title}</i>. {r!.source}, {r!.year}.</li>)}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
