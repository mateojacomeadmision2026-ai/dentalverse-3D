import { Link } from 'react-router-dom';
import { ROADMAP } from '../../content/roadmap';
import { PageHeader, StatusPill } from '../../components/ui';

export default function RoadmapPage() {
  const phases = [...new Set(ROADMAP.map((r) => r.phase))];
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Especialidades y laboratorios" title="Mapa de módulos"
        subtitle="Estado real de cada módulo. Solo se marca como disponible lo que ya funciona; el resto se desarrollará por fases." />
      {phases.map((ph) => (
        <section key={ph}>
          <h2 className="mb-3 text-lg font-bold">Fase {ph}{ph === 1 ? ' · Núcleo' : ''}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ROADMAP.filter((r) => r.phase === ph).map((r) => {
              const body = (
                <>
                  <div className="mb-2 flex items-center justify-between gap-2"><h3 className="font-bold">{r.title}</h3><StatusPill status={r.status} /></div>
                  <p className="text-sm text-slate-500">{r.description}</p>
                </>
              );
              return r.route
                ? <Link key={r.id} to={r.route} className="card p-5 transition hover:-translate-y-0.5">{body}</Link>
                : <div key={r.id} className="card p-5 opacity-80">{body}</div>;
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
