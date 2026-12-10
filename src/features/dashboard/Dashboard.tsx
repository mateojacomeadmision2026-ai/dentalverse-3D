import { Link } from 'react-router-dom';
import { useProgress } from '../../store/progress';
import { computeBadges, moduleProgress, overallProgress } from '../../lib/badges';
import { MODULES, AREAS, ITINERARIES } from '../../content/curriculum';
import { CASES } from '../../content/cases';
import { ROADMAP } from '../../content/roadmap';
import { ProgressRing, ProgressBar, StatusPill } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { HeroTooth } from './HeroTooth';

const QUICK = [
  { to: '/atlas', title: 'Atlas dental 3D', text: '52 dientes con morfología propia, capas y cortes.', icon: 'cube', grad: 'from-sky-400 to-blue-600' },
  { to: '/odontograma', title: 'Odontograma', text: 'Registro FDI por superficie, historial y exportación.', icon: 'grid', grad: 'from-emerald-400 to-teal-600' },
  { to: '/laboratorio/histologia', title: 'Histología', text: 'Corte interactivo y microscopio virtual.', icon: 'flask', grad: 'from-fuchsia-400 to-purple-600' },
  { to: '/casos', title: 'Clínica virtual', text: `${CASES.length} pacientes ficticios con decisiones razonadas.`, icon: 'stethoscope', grad: 'from-rose-400 to-red-600' },
];

export default function Dashboard() {
  const p = useProgress();
  const overall = overallProgress(p);
  const badges = computeBadges(p);
  const earned = badges.filter((b) => b.earned).length;
  const casesDone = Object.keys(p.caseResults).length;
  const nextModule = MODULES.find((m) => moduleProgress(p, m.id) < 100);

  return (
    <div className="space-y-8">
      <section className="card relative overflow-hidden p-6 sm:p-8 animate-in">
        <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-blue-600/10" aria-hidden />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="label mb-2">Universidad odontológica virtual</p>
            <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
              Aprende odontología <span className="bg-gradient-to-r from-sky-400 to-blue-600 bg-clip-text text-transparent">en tres dimensiones</span>
            </h1>
            <p className="mt-4 max-w-xl text-slate-600 dark:text-slate-400">
              Anatomía, histología, registro clínico y razonamiento diagnóstico con modelos interactivos y pacientes ficticios. Gratis, en español y sin cuentas: tu progreso se guarda en este dispositivo.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to={nextModule ? `/academia/modulo/${nextModule.id}` : '/academia'} className="btn-primary"><Icon name="play" size={16} /> {overall > 0 ? 'Continuar aprendiendo' : 'Empezar ahora'}</Link>
              <Link to="/atlas" className="btn-secondary"><Icon name="cube" size={16} /> Abrir atlas 3D</Link>
            </div>
          </div>
          <HeroTooth />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Resumen de progreso">
        <div className="card flex items-center gap-4 p-5">
          <ProgressRing value={overall} label={`Progreso global ${overall}%`} />
          <div><p className="label">Progreso global</p><p className="text-sm text-slate-500">{p.completedLessons.length} lecciones completadas</p></div>
        </div>
        <Stat label="Casos resueltos" value={`${casesDone}/${CASES.length}`} icon="stethoscope" />
        <Stat label="Dientes explorados" value={`${p.atlasTeethViewed.length}/52`} icon="cube" />
        <Stat label="Insignias" value={`${earned}/${badges.length}`} icon="award" />
      </section>

      {p.lastVisited && (
        <Link to={p.lastVisited.to} className="card flex items-center justify-between p-4 transition hover:-translate-y-0.5">
          <div><p className="label">Continúa donde lo dejaste</p><p className="font-semibold">{p.lastVisited.title}</p></div>
          <Icon name="chevron" />
        </Link>
      )}

      <section>
        <h2 className="mb-4 text-xl font-bold">Laboratorios y herramientas</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK.map((q, i) => (
            <Link key={q.to} to={q.to} className="card group p-5 transition hover:-translate-y-1 animate-in" style={{ animationDelay: `${i * 60}ms` }}>
              <div className={`mb-4 grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${q.grad} text-white shadow-lg`}><Icon name={q.icon} /></div>
              <h3 className="font-semibold">{q.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{q.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Itinerarios</h2>
            <Link to="/academia" className="btn-ghost">Ver academia</Link>
          </div>
          <div className="space-y-4">
            {ITINERARIES.map((it) => {
              const v = Math.round(it.moduleIds.reduce((s, id) => s + moduleProgress(p, id), 0) / it.moduleIds.length);
              return (
                <Link key={it.id} to="/academia" className="block rounded-2xl p-3 transition hover:bg-black/[0.03] dark:hover:bg-white/5">
                  <div className="mb-2 flex items-center justify-between"><span className="font-semibold">{it.title}</span><span className="text-sm text-slate-500">{v}%</span></div>
                  <ProgressBar value={v} />
                  <p className="mt-2 text-xs text-slate-500">{it.description}</p>
                </Link>
              );
            })}
          </div>
        </div>
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Especialidades</h2>
            <Link to="/modulos" className="btn-ghost">Todas</Link>
          </div>
          <ul className="space-y-2">
            {ROADMAP.slice(0, 9).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 text-sm">
                {r.route ? <Link to={r.route} className="font-medium hover:text-accent">{r.title}</Link> : <span className="text-slate-500">{r.title}</span>}
                <StatusPill status={r.status} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-xl font-bold">Áreas curriculares</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {AREAS.map((a) => {
            const mods = MODULES.filter((m) => m.areaId === a.id);
            return (
              <Link key={a.id} to={`/academia?area=${a.id}`} className="card p-4 text-center transition hover:-translate-y-0.5">
                <div className="text-2xl" aria-hidden>{a.icon}</div>
                <p className="mt-1 text-sm font-semibold">{a.title}</p>
                <p className="text-xs text-slate-500">{mods.length} {mods.length === 1 ? 'módulo' : 'módulos'}</p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, icon }: { label: string; value: string; icon: string }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-accent/10 text-accent"><Icon name={icon} /></div>
      <div><p className="label">{label}</p><p className="text-2xl font-bold">{value}</p></div>
    </div>
  );
}
