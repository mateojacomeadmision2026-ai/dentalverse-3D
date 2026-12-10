export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  /** Índice de la opción correcta. */
  answer: number;
  explanation: string;
}

export interface QuizResult {
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  wrongIds: string[];
}

export const PASS_THRESHOLD = 70;

export function gradeQuiz(questions: QuizQuestion[], answers: Record<string, number | undefined>, threshold = PASS_THRESHOLD): QuizResult {
  let correct = 0;
  const wrongIds: string[] = [];
  for (const q of questions) {
    if (answers[q.id] === q.answer) correct++;
    else wrongIds.push(q.id);
  }
  const total = questions.length;
  const percent = total === 0 ? 0 : Math.round((correct / total) * 100);
  return { correct, total, percent, passed: percent >= threshold, wrongIds };
}

/** Barajado determinista (mulberry32) para exámenes reproducibles. */
export function seededShuffle<T>(arr: T[], seed: number): T[] {
  let a = seed >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Evalúa una justificación escrita buscando conceptos clave (autoevaluación orientativa). */
export function rubricCheck(text: string, keywords: { concept: string; terms: string[] }[]) {
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const t = norm(text);
  return keywords.map((k) => ({ concept: k.concept, found: k.terms.some((term) => t.includes(norm(term))) }));
}
