import { describe, it, expect } from 'vitest';
import { gradeQuiz, seededShuffle, rubricCheck } from '../lib/quiz';
import { scoreStep } from '../features/cases/CasePlayer';
import { computeBadges, moduleProgress, type ProgressSnapshot } from '../lib/badges';
import { MODULES } from '../content/curriculum';

const qs = [
  { id: 'a', prompt: '', options: ['x', 'y'], answer: 0, explanation: '' },
  { id: 'b', prompt: '', options: ['x', 'y'], answer: 1, explanation: '' },
  { id: 'c', prompt: '', options: ['x', 'y'], answer: 1, explanation: '' },
];

describe('Evaluaciones', () => {
  it('corrige cuestionarios con umbral del 70 %', () => {
    expect(gradeQuiz(qs, { a: 0, b: 1, c: 1 })).toMatchObject({ correct: 3, percent: 100, passed: true });
    expect(gradeQuiz(qs, { a: 0, b: 1, c: 0 })).toMatchObject({ correct: 2, percent: 67, passed: false, wrongIds: ['c'] });
    expect(gradeQuiz(qs, {})).toMatchObject({ correct: 0, passed: false });
    expect(gradeQuiz([], {}).percent).toBe(0);
  });
  it('baraja de forma determinista sin perder elementos', () => {
    const arr = Array.from({ length: 20 }, (_, i) => i);
    const a = seededShuffle(arr, 42), b = seededShuffle(arr, 42);
    expect(a).toEqual(b);
    expect([...a].sort((x, y) => x - y)).toEqual(arr);
    expect(seededShuffle(arr, 7)).not.toEqual(a);
  });
  it('detecta conceptos en el razonamiento sin importar tildes', () => {
    const r = rubricCheck('Es una PULPITIS irreversible por dolor espontaneo', [{ concept: 'Dolor', terms: ['espontáneo'] }, { concept: 'Fístula', terms: ['fístula'] }]);
    expect(r).toEqual([{ concept: 'Dolor', found: true }, { concept: 'Fístula', found: false }]);
  });
  it('puntúa pasos de casos de respuesta única y múltiple', () => {
    const opts = [{ correct: true }, { correct: true }, { correct: false }];
    expect(scoreStep(opts, [0])).toBe(1);
    expect(scoreStep(opts, [2])).toBe(0);
    expect(scoreStep(opts, [0, 1], true)).toBe(1);
    expect(scoreStep(opts, [0], true)).toBe(0.5);
    expect(scoreStep(opts, [0, 2], true)).toBe(0);
    expect(scoreStep(opts, [2], true)).toBe(0);
  });
  it('calcula progreso de módulo e insignias', () => {
    const m = MODULES[0];
    const p: ProgressSnapshot = { completedLessons: m.lessons.map((l) => `${m.id}/${l.id}`), quizScores: { [m.id]: 80 }, examScores: {}, caseResults: {}, atlasTeethViewed: [11, 12], histoIdentified: 10, odontogramEdits: 0 };
    expect(moduleProgress(p, m.id)).toBe(100);
    const b = computeBadges(p);
    expect(b.find((x) => x.id === 'primer-modulo')?.earned).toBe(true);
    expect(b.find((x) => x.id === 'histologo')?.earned).toBe(true);
    expect(b.find((x) => x.id === 'anatomista')?.earned).toBe(false);
  });
});
