import { Link } from 'react-router-dom';
import { CASES } from '../../content/cases';
import { useProgress } from '../../store/progress';
import { PageHeader, Disclaimer } from '../../components/ui';

export default function CasesList() {
  const results = useProgress((s) => s.caseResults);
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Clínica virtual" title="Pacientes virtuales"
        subtitle={`${CASES.length} casos ficticios de complejidad progresiva. Toma decisiones, justifica tu razonamiento y recibe retroalimentación. Hay más casos en preparación (objetivo: 20).`} />
      <Disclaimer />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {CASES.map((c, i) => {
          const r = results[c.id];
          return (
            <Link key={c.id} to={`/casos/${c.id}`} className="card flex flex-col p-5 transition hover:-translate-y-1 animate-in" style={{ animationDelay: `${i * 50}ms` }}>
              <div className="mb-3 flex items-center justify-between">
                <span className="chip">Caso {i + 1}</span>
                <span className="text-xs text-slate-500" aria-label={`Dificultad ${c.difficulty} de 5`}>{'●'.repeat(c.difficulty)}<span className="opacity-30">{'●'.repeat(5 - c.difficulty)}</span></span>
              </div>
              <h2 className="font-bold">{c.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{c.patient.alias}, {c.patient.age} años · {c.area}</p>
              <p className="mt-3 flex-1 text-sm italic text-slate-600 dark:text-slate-400">{c.complaint}</p>
              <p className="mt-3 text-xs font-semibold">{r ? <span className={r.score >= 70 ? 'text-emerald-600' : 'text-amber-600'}>Mejor puntuación: {r.score}%</span> : <span className="text-accent">Empezar caso →</span>}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
