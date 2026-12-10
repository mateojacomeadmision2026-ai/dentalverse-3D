import { useState } from 'react';
import { gradeQuiz, type QuizQuestion, type QuizResult } from '../lib/quiz';
import { Icon } from './Icon';

export function Quiz({ questions, onFinish, title }: { questions: QuizQuestion[]; onFinish: (r: QuizResult) => void; title?: string }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<QuizResult | null>(null);
  const allAnswered = questions.every((q) => answers[q.id] !== undefined);

  const submit = () => { const r = gradeQuiz(questions, answers); setResult(r); onFinish(r); };
  const retry = () => { setAnswers({}); setResult(null); };

  return (
    <div className="space-y-5">
      {title && <h3 className="text-lg font-bold">{title}</h3>}
      {questions.map((q, i) => (
        <fieldset key={q.id} className="rounded-2xl bg-black/[0.03] p-4 dark:bg-white/5">
          <legend className="sr-only">Pregunta {i + 1}</legend>
          <p className="mb-3 font-semibold"><span className="text-slate-400">{i + 1}.</span> {q.prompt}</p>
          <div className="grid gap-2">
            {q.options.map((opt, k) => {
              const chosen = answers[q.id] === k;
              const show = result !== null;
              const correct = k === q.answer;
              const cls = show
                ? correct ? 'border-emerald-500 bg-emerald-500/10' : chosen ? 'border-red-500 bg-red-500/10' : 'border-transparent opacity-70'
                : chosen ? 'border-accent bg-accent/10' : 'border-transparent bg-white dark:bg-slate-800/60';
              return (
                <label key={k} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 px-3 py-2 text-sm transition ${cls}`}>
                  <input type="radio" name={q.id} className="mt-0.5 accent-[#0a84ff]" checked={chosen} disabled={show} onChange={() => setAnswers({ ...answers, [q.id]: k })} />
                  <span className="flex-1">{opt}</span>
                  {show && correct && <Icon name="check" size={16} className="text-emerald-600" />}
                </label>
              );
            })}
          </div>
          {result && <p className={`mt-3 text-sm ${answers[q.id] === q.answer ? 'text-emerald-700 dark:text-emerald-300' : 'text-red-700 dark:text-red-300'}`}>{answers[q.id] === q.answer ? 'Correcto. ' : 'Incorrecto. '}<span className="text-slate-600 dark:text-slate-300">{q.explanation}</span></p>}
        </fieldset>
      ))}
      {!result ? (
        <button className="btn-primary" disabled={!allAnswered} onClick={submit}>Corregir</button>
      ) : (
        <div className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4 ${result.passed ? 'bg-emerald-500/10' : 'bg-amber-500/10'}`} role="status">
          <p className="font-semibold">{result.correct}/{result.total} correctas · {result.percent}% — {result.passed ? '¡Aprobado!' : 'Necesitas un 70 % para aprobar.'}</p>
          <button className="btn-secondary" onClick={retry}>Reintentar</button>
        </div>
      )}
    </div>
  );
}
