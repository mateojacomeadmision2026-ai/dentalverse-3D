import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { moduleById, lessonKey } from '../../content/curriculum';
import { useProgress } from '../../store/progress';
import { refById } from '../../content/bibliography';
import { Icon } from '../../components/Icon';

export default function LessonPage() {
  const { moduleId = '', lessonId = '' } = useParams();
  const navigate = useNavigate();
  const m = moduleById(moduleId);
  const idx = m?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = m && idx >= 0 ? m.lessons[idx] : undefined;
  const { completedLessons, completeLesson, uncompleteLesson, notes, setNote, setLastVisited } = useProgress();
  const key = lessonKey(moduleId, lessonId);
  const [note, setLocal] = useState(notes[key] ?? '');

  useEffect(() => { setLocal(notes[key] ?? ''); }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (lesson) setLastVisited({ title: `Lección · ${lesson.title}`, to: `/academia/modulo/${moduleId}/${lessonId}` }); }, [lesson, moduleId, lessonId, setLastVisited]);

  if (!m || !lesson) return <div className="card p-6">Lección no encontrada. <Link className="btn-ghost" to="/academia">Volver</Link></div>;
  const done = completedLessons.includes(key);
  const next = m.lessons[idx + 1];

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <Link to={`/academia/modulo/${m.id}`} className="btn-ghost !px-0"><Icon name="back" size={16} /> {m.title}</Link>
      <header className="animate-in">
        <p className="label">Lección {idx + 1} de {m.lessons.length} · {lesson.minutes} min</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">{lesson.title}</h1>
      </header>
      <div className="card p-6 sm:p-8">
        <div className="prose-dv">{lesson.body.map((p, i) => <p key={i}>{p}</p>)}</div>
        <div className="mt-6 rounded-2xl bg-accent/10 p-4">
          <p className="mb-2 font-semibold text-accent">Ideas clave</p>
          <ul className="list-disc space-y-1 pl-5 text-sm">{lesson.keyPoints.map((k) => <li key={k}>{k}</li>)}</ul>
        </div>
        <div className="mt-6">
          <p className="label mb-1">Referencias</p>
          <ul className="space-y-1 text-xs text-slate-500">{lesson.refs.map((r) => { const ref = refById(r); return ref ? <li key={r}>{ref.authors}. <i>{ref.title}</i>. {ref.source}, {ref.year}.</li> : null; })}</ul>
        </div>
      </div>
      <div className="card p-5">
        <label htmlFor="note" className="mb-2 flex items-center gap-2 font-semibold"><Icon name="note" size={18} /> Mis notas</label>
        <textarea id="note" className="input min-h-28" value={note} onChange={(e) => setLocal(e.target.value)} onBlur={() => setNote(key, note)} placeholder="Escribe tus apuntes; se guardan en este dispositivo." />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button className={done ? 'btn-secondary' : 'btn-primary'} onClick={() => (done ? uncompleteLesson(key) : completeLesson(key))}>
          <Icon name="check" size={16} /> {done ? 'Completada (desmarcar)' : 'Marcar como completada'}
        </button>
        {next
          ? <button className="btn-secondary" onClick={() => { setNote(key, note); if (!done) completeLesson(key); navigate(`/academia/modulo/${m.id}/${next.id}`); }}>Siguiente: {next.title} <Icon name="chevron" size={16} /></button>
          : <Link className="btn-secondary" to={`/academia/modulo/${m.id}`}>Ir al cuestionario <Icon name="chevron" size={16} /></Link>}
      </div>
    </article>
  );
}
