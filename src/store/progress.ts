import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProgressSnapshot } from '../lib/badges';

interface ProgressState extends ProgressSnapshot {
  notes: Record<string, string>;
  caseReasoning: Record<string, string>;
  lastVisited?: { title: string; to: string };
  completeLesson: (key: string) => void;
  uncompleteLesson: (key: string) => void;
  recordQuiz: (moduleId: string, percent: number) => void;
  recordExam: (itineraryId: string, percent: number) => void;
  recordCase: (caseId: string, score: number, reasoning: string) => void;
  viewTooth: (fdi: number) => void;
  addHistoIdentified: () => void;
  addOdontogramEdit: () => void;
  setNote: (key: string, text: string) => void;
  setLastVisited: (v: { title: string; to: string }) => void;
  importProgress: (json: string) => void;
  reset: () => void;
}

const initial: ProgressSnapshot & { notes: Record<string, string>; caseReasoning: Record<string, string> } = {
  completedLessons: [],
  quizScores: {},
  examScores: {},
  caseResults: {},
  atlasTeethViewed: [],
  histoIdentified: 0,
  odontogramEdits: 0,
  notes: {},
  caseReasoning: {},
};

export const useProgress = create<ProgressState>()(
  persist(
    (set) => ({
      ...initial,
      completeLesson: (key) => set((s) => (s.completedLessons.includes(key) ? s : { completedLessons: [...s.completedLessons, key] })),
      uncompleteLesson: (key) => set((s) => ({ completedLessons: s.completedLessons.filter((k) => k !== key) })),
      recordQuiz: (moduleId, percent) => set((s) => ({ quizScores: { ...s.quizScores, [moduleId]: Math.max(percent, s.quizScores[moduleId] ?? 0) } })),
      recordExam: (id, percent) => set((s) => ({ examScores: { ...s.examScores, [id]: Math.max(percent, s.examScores[id] ?? 0) } })),
      recordCase: (caseId, score, reasoning) => set((s) => ({
        caseResults: { ...s.caseResults, [caseId]: { score: Math.max(score, s.caseResults[caseId]?.score ?? 0), completedAt: new Date().toISOString() } },
        caseReasoning: { ...s.caseReasoning, [caseId]: reasoning },
      })),
      viewTooth: (fdi) => set((s) => (s.atlasTeethViewed.includes(fdi) ? s : { atlasTeethViewed: [...s.atlasTeethViewed, fdi] })),
      addHistoIdentified: () => set((s) => ({ histoIdentified: s.histoIdentified + 1 })),
      addOdontogramEdit: () => set((s) => ({ odontogramEdits: s.odontogramEdits + 1 })),
      setNote: (key, text) => set((s) => {
        const notes = { ...s.notes };
        if (text.trim()) notes[key] = text; else delete notes[key];
        return { notes };
      }),
      setLastVisited: (lastVisited) => set({ lastVisited }),
      importProgress: (json) => {
        const data = JSON.parse(json);
        if (!data || typeof data !== 'object' || !Array.isArray(data.completedLessons)) throw new Error('Archivo de progreso no válido');
        set({
          completedLessons: data.completedLessons.filter((x: unknown) => typeof x === 'string'),
          quizScores: data.quizScores ?? {},
          examScores: data.examScores ?? {},
          caseResults: data.caseResults ?? {},
          atlasTeethViewed: Array.isArray(data.atlasTeethViewed) ? data.atlasTeethViewed : [],
          histoIdentified: Number(data.histoIdentified) || 0,
          odontogramEdits: Number(data.odontogramEdits) || 0,
          notes: data.notes ?? {},
          caseReasoning: data.caseReasoning ?? {},
        });
      },
      reset: () => set({ ...initial }),
    }),
    { name: 'dv-progress', version: 1 },
  ),
);

export function exportProgress(): string {
  const s = useProgress.getState();
  const { completedLessons, quizScores, examScores, caseResults, atlasTeethViewed, histoIdentified, odontogramEdits, notes, caseReasoning } = s;
  return JSON.stringify({ app: 'dentalverse-3d', version: 1, exportedAt: new Date().toISOString(), completedLessons, quizScores, examScores, caseResults, atlasTeethViewed, histoIdentified, odontogramEdits, notes, caseReasoning }, null, 2);
}
