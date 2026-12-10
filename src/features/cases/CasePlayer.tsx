import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { caseById, type ClinicalCase } from '../../content/cases';
import { createOdontogram, setStatus, setSurface, type Odontogram, type Surface } from '../../lib/odontogram';
import { rubricCheck } from '../../lib/quiz';
import { useProgress } from '../../store/progress';
import { OdontogramChart } from '../odontogram/OdontogramChart';
import { SyntheticRadiograph } from './SyntheticRadiograph';
import { Disclaimer } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { refById } from '../../content/bibliography';

export function caseOdontogram(c: ClinicalCase): Odontogram {
  let o = createOdontogram(c.patient.alias, c.dentition, new Date(0));
  for (const f of c.odontogram) {
    if (f.status) o = setStatus(o, f.fdi, f.status, new Date(0));
    for (const [s, cond] of Object.entries(f.surfaces ?? {})) o = setSurface(o, f.fdi, s as Surface, cond!, new Date(0));
  }
  return o;
}

/** Puntuación de un paso: única = 1/0; múltiple = aciertos − errores, normalizado. */
export function scoreStep(options: { correct: boolean }[], chosen: number[], multiple?: boolean): number {
  if (!multiple) return chosen.length === 1 && options[chosen[0]]?.correct ? 1 : 0;
  const correctIdx = options.map((o, i) => (o.correct ? i : -1)).filter((i) => i >= 0);
  const hits = chosen.filter((i) => options[i]?.correct).length;
  const wrong = chosen.filter((i) => !options[i]?.correct).length;
  return Math.max(0, (hits - wrong) / correctIdx.length);
}

type Phase = 'history' | 'decisions' | 'reasoning' | 'result';

export default function CasePlayer() {
  const { caseId = '' } = useParams();
  const c = caseById(caseId);
  const { recordCase, setLastVisited, caseReasoning } = useProgress();
  const [phase, setPhase] = useState<Phase>('history');
  const [answers, setAnswers] = useState<Record<string, number[]>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [reasoning, setReasoning] = useState(caseReasoning[caseId] ?? '');
  const chart = useMemo(() => (c ? caseOdontogram(c) : null), [c]);

  useEffect(() => { if (c) setLastVisited({ title: `Caso · ${c.title}`, to: `/casos/${c.id}` }); }, [c, setLastVisited]);

  if (!c || !chart) return <div className="card p-6">Caso no encontrado. <Link to="/casos" className="btn-ghost">Volver</Link></div>;

  const stepScores = c.steps.map((s) => scoreStep(s.options, answers[s.id] ?? [], s.multiple));
  const decisionScore = Math.round((stepScores.reduce((a, b) => a + b, 0) / c.steps.length) * 100);
  const rubric = rubricCheck(reasoning, c.rubric);
  const allChecked = c.steps.every((s) => checked[s.id]);

  const toggle = (stepId: string, i: number, multiple?: boolean) => {
    if (checked[stepId]) return;
    setAnswers((a) => {
      const cur = a[stepId] ?? [];
      return { ...a, [stepId]: multiple ? (cur.includes(i) ? cur.filter((x) => x !== i) : [...cur, i]) : [i] };
    });
  };

  const finish = () => { recordCase(c.id, decisionScore, reasoning); setPhase('result'); };
  const restart = () => { setAnswers({}); setChecked({}); setPhase('history'); };

  const PHASES: { id: Phase; label: string }[] = [{ id: 'history', label: 'Historia y exploración' }, { id: 'decisions', label: 'Decisiones' }, { id: 'reasoning', label: 'Razonamiento' }, { id: 'result', label: 'Resultado' }];
  const phaseIdx = PHASES.findIndex((p) => p.id === phase);

  return (
    <div className="space-y-6">
      <Link to="/casos" className="btn-ghost !px-0"><Icon name="back" size={16} /> Pacientes virtuales</Link>
      <header className="animate-in">
        <p className="label">{c.area} · dificultad {c.difficulty}/5</p>
        <h1 className="text-3xl font-bold">{c.title}</h1>
        <p className="mt-1 text-slate-500">{c.patient.alias} · {c.patient.age} años · {c.patient.sex === 'F' ? 'mujer' : 'hombre'}</p>
      </header>
      <ol className="flex flex-wrap gap-2" aria-label="Fases del caso">
        {PHASES.map((p, i) => <li key={p.id} className={`chip !px-3 !py-1.5 ${i === phaseIdx ? '!bg-accent !text-white' : i < phaseIdx ? 'text-emerald-600' : ''}`}>{i < phaseIdx ? '✓ ' : `${i + 1}. `}{p.label}</li>)}
      </ol>

      {phase === 'history' && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="card space-y-4 p-5">
            <Block title="Motivo de consulta"><p className="italic">{c.complaint}</p></Block>
            <Block title="Enfermedad actual"><List items={c.history} /></Block>
            <Block title="Antecedentes médicos"><List items={c.medical} /></Block>
            <Block title="Síntomas"><List items={c.symptoms} /></Block>
            <Block title="Exploración"><List items={c.exam} /></Block>
            <Block title="Diagnósticos diferenciales a considerar"><List items={c.differentials} /></Block>
          </div>
          <div className="min-w-0 space-y-5">
            <div className="card p-4"><p className="label mb-2">Odontograma</p><OdontogramChart chart={chart} readOnly size={22} /></div>
            {c.studies.map((s) => <div key={s.title} className="card p-4"><p className="label mb-2">Estudio complementario</p><SyntheticRadiograph study={s} /></div>)}
            <button className="btn-primary w-full" onClick={() => setPhase('decisions')}>Pasar a la toma de decisiones <Icon name="chevron" size={16} /></button>
          </div>
        </div>
      )}

      {phase === 'decisions' && (
        <div className="space-y-4">
          {c.steps.map((s, si) => (
            <div key={s.id} className="card p-5">
              <p className="label">Paso {si + 1} · {s.title}</p>
              <p className="mb-3 mt-1 font-semibold">{s.prompt}</p>
              <div className="grid gap-2">
                {s.options.map((o, i) => {
                  const chosen = (answers[s.id] ?? []).includes(i);
                  const done = checked[s.id];
                  const cls = done ? (o.correct ? 'border-emerald-500 bg-emerald-500/10' : chosen ? 'border-red-500 bg-red-500/10' : 'border-transparent opacity-70') : chosen ? 'border-accent bg-accent/10' : 'border-transparent bg-black/[0.03] dark:bg-white/5';
                  return (
                    <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 px-3 py-2 text-sm ${cls}`}>
                      <input type={s.multiple ? 'checkbox' : 'radio'} name={s.id} checked={chosen} disabled={done} onChange={() => toggle(s.id, i, s.multiple)} className="mt-0.5 accent-[#0a84ff]" />
                      <span className="flex-1">{o.text}{done && (chosen || o.correct) && <span className="mt-1 block text-xs text-slate-600 dark:text-slate-300">{o.feedback}</span>}</span>
                    </label>
                  );
                })}
              </div>
              {!checked[s.id] ? (
                <button className="btn-secondary mt-3" disabled={!(answers[s.id]?.length)} onClick={() => setChecked({ ...checked, [s.id]: true })}>Comprobar</button>
              ) : <p className="mt-3 text-sm font-semibold">{Math.round(stepScores[si] * 100)}% en este paso</p>}
            </div>
          ))}
          <div className="flex justify-between">
            <button className="btn-secondary" onClick={() => setPhase('history')}>Revisar historia</button>
            <button className="btn-primary" disabled={!allChecked} onClick={() => setPhase('reasoning')}>Explicar mi razonamiento</button>
          </div>
        </div>
      )}

      {phase === 'reasoning' && (
        <div className="card space-y-4 p-5">
          <label htmlFor="reasoning" className="block font-semibold">Explica tu razonamiento clínico (diagnóstico, hallazgos que lo apoyan y manejo educativo propuesto)</label>
          <textarea id="reasoning" className="input min-h-40" value={reasoning} onChange={(e) => setReasoning(e.target.value)} placeholder="Ej.: Considero que se trata de… porque… Descarto… El manejo sería…" />
          <p className="text-xs text-slate-500">La autoevaluación busca conceptos clave en tu texto; es orientativa y no sustituye la corrección de un docente.</p>
          <div className="flex justify-between"><button className="btn-secondary" onClick={() => setPhase('decisions')}>Volver</button><button className="btn-primary" disabled={reasoning.trim().length < 20} onClick={finish}>Finalizar caso</button></div>
        </div>
      )}

      {phase === 'result' && (
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="card space-y-4 p-5">
            <p className="label">Puntuación de decisiones</p>
            <p className={`text-5xl font-bold ${decisionScore >= 70 ? 'text-emerald-600' : 'text-amber-600'}`}>{decisionScore}%</p>
            <div><p className="label mb-2">Conceptos en tu justificación</p>
              <ul className="space-y-1 text-sm">{rubric.map((r) => <li key={r.concept} className="flex items-center gap-2">{r.found ? <Icon name="check" size={16} className="text-emerald-600" /> : <Icon name="x" size={16} className="text-amber-600" />}{r.concept}</li>)}</ul>
            </div>
            <button className="btn-secondary" onClick={restart}>Repetir caso</button>
          </div>
          <div className="card space-y-4 p-5">
            <Block title="Mensajes clave"><List items={c.takeaways} /></Block>
            <Block title="Bibliografía"><List items={c.refs.map((r) => { const x = refById(r); return x ? `${x.authors}. ${x.title}. ${x.source}, ${x.year}.` : r; })} /></Block>
            <Disclaimer />
          </div>
        </div>
      )}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <section><h2 className="label mb-1">{title}</h2><div className="text-sm text-slate-700 dark:text-slate-300">{children}</div></section>;
}
function List({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-1 pl-5">{items.map((i) => <li key={i}>{i}</li>)}</ul>;
}
