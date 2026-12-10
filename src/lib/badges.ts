import { MODULES, ITINERARIES } from '../content/curriculum';
import { CASES } from '../content/cases';

export interface ProgressSnapshot {
  completedLessons: string[];
  quizScores: Record<string, number>;
  examScores: Record<string, number>;
  caseResults: Record<string, { score: number; completedAt: string }>;
  atlasTeethViewed: number[];
  histoIdentified: number;
  odontogramEdits: number;
}

export interface Badge { id: string; title: string; description: string; icon: string; earned: boolean }

const PASS = 70;

export function moduleProgress(p: ProgressSnapshot, moduleId: string): number {
  const m = MODULES.find((x) => x.id === moduleId);
  if (!m) return 0;
  const lessons = m.lessons.filter((l) => p.completedLessons.includes(`${m.id}/${l.id}`)).length;
  const quiz = (p.quizScores[m.id] ?? 0) >= PASS ? 1 : 0;
  return Math.round(((lessons + quiz) / (m.lessons.length + 1)) * 100);
}

export function isModuleComplete(p: ProgressSnapshot, moduleId: string): boolean {
  return moduleProgress(p, moduleId) === 100;
}

export function overallProgress(p: ProgressSnapshot): number {
  const total = MODULES.reduce((s, m) => s + moduleProgress(p, m.id), 0);
  return Math.round(total / MODULES.length);
}

export function computeBadges(p: ProgressSnapshot): Badge[] {
  const passedCases = Object.values(p.caseResults).filter((r) => r.score >= PASS).length;
  const b = (id: string, title: string, description: string, icon: string, earned: boolean): Badge => ({ id, title, description, icon, earned });
  return [
    b('primera-leccion', 'Primer paso', 'Completa tu primera lección.', '🎓', p.completedLessons.length >= 1),
    b('primer-modulo', 'Módulo superado', 'Completa todas las lecciones y aprueba el cuestionario de un módulo.', '📘', MODULES.some((m) => isModuleComplete(p, m.id))),
    b('anatomista', 'Anatomista', 'Explora 10 dientes distintos en el atlas 3D.', '🦷', p.atlasTeethViewed.length >= 10),
    b('histologo', 'Ojo de microscopio', 'Identifica correctamente 10 estructuras en el laboratorio de histología.', '🔬', p.histoIdentified >= 10),
    b('registrador', 'Registro clínico', 'Realiza 10 anotaciones en el odontograma.', '📋', p.odontogramEdits >= 10),
    b('clinico', 'Razonamiento clínico', 'Aprueba 3 casos clínicos virtuales.', '🩺', passedCases >= 3),
    b('todos-casos', 'Clínica completa', `Aprueba los ${CASES.length} casos disponibles.`, '🏥', passedCases >= CASES.length),
    ...ITINERARIES.map((it) => b(`examen-${it.id}`, `Examen ${it.id}`, `Aprueba el examen acumulativo del ${it.title.toLowerCase()}.`, '🏅', (p.examScores[it.id] ?? 0) >= PASS)),
  ];
}
