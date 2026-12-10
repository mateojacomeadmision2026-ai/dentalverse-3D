import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ITINERARIES, examQuestions } from '../../content/curriculum';
import { seededShuffle } from '../../lib/quiz';
import { useProgress } from '../../store/progress';
import { Quiz } from '../../components/Quiz';
import { PageHeader } from '../../components/ui';
import { Icon } from '../../components/Icon';

export const EXAM_SIZE = 12;

export default function ExamPage() {
  const { itineraryId = '' } = useParams();
  const it = ITINERARIES.find((i) => i.id === itineraryId);
  const [seed, setSeed] = useState(() => Date.now() % 100000);
  const recordExam = useProgress((s) => s.recordExam);
  const best = useProgress((s) => s.examScores[itineraryId]);
  const questions = useMemo(() => (it ? seededShuffle(examQuestions(it), seed).slice(0, EXAM_SIZE) : []), [it, seed]);
  if (!it) return <div className="card p-6">Itinerario no encontrado.</div>;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link to="/academia" className="btn-ghost !px-0"><Icon name="back" size={16} /> Academia</Link>
      <PageHeader eyebrow="Evaluación acumulativa" title={`Examen · ${it.title}`} subtitle={`${questions.length} preguntas aleatorias de todos los módulos del itinerario. Aprobado: 70 %. ${best !== undefined ? `Mejor resultado: ${best}%.` : ''}`}
        actions={<button className="btn-secondary" onClick={() => setSeed(seed + 1)}>Nuevo examen</button>} />
      <div className="card p-5"><Quiz key={seed} questions={questions} onFinish={(r) => recordExam(it.id, r.percent)} /></div>
    </div>
  );
}
