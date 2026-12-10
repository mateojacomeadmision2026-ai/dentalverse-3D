import { describe, it, expect, beforeEach } from 'vitest';
import { useProgress, exportProgress } from '../store/progress';
import { useOdontogram } from '../store/odontogram';
import { useSettings } from '../store/settings';
import { setSurface } from '../lib/odontogram';

describe('Persistencia local', () => {
  beforeEach(() => { localStorage.clear(); useProgress.getState().reset(); });

  it('guarda el progreso en localStorage', () => {
    useProgress.getState().completeLesson('anatomia-fundamentos/caras');
    useProgress.getState().recordQuiz('anatomia-fundamentos', 80);
    useProgress.getState().recordQuiz('anatomia-fundamentos', 60); // conserva el mejor
    const stored = JSON.parse(localStorage.getItem('dv-progress')!);
    expect(stored.state.completedLessons).toContain('anatomia-fundamentos/caras');
    expect(stored.state.quizScores['anatomia-fundamentos']).toBe(80);
  });
  it('exporta e importa el progreso', () => {
    useProgress.getState().viewTooth(36);
    useProgress.getState().setNote('a/b', 'nota');
    const json = exportProgress();
    useProgress.getState().reset();
    expect(useProgress.getState().atlasTeethViewed).toEqual([]);
    useProgress.getState().importProgress(json);
    expect(useProgress.getState().atlasTeethViewed).toEqual([36]);
    expect(useProgress.getState().notes['a/b']).toBe('nota');
    expect(() => useProgress.getState().importProgress('{}')).toThrow();
  });
  it('persiste el odontograma y permite deshacer', () => {
    const s = useOdontogram.getState();
    s.reset('Ficticio', 'permanent');
    expect(useOdontogram.getState().apply((o) => setSurface(o, 11, 'V', 'resina'))).toBe(true);
    expect(JSON.parse(localStorage.getItem('dv-odontogram')!).state.chart.teeth['11'].surfaces.V).toBe('resina');
    useOdontogram.getState().undo();
    expect(useOdontogram.getState().chart.teeth['11']).toBeUndefined();
  });
  it('persiste ajustes', () => {
    useSettings.getState().setTheme('dark');
    expect(JSON.parse(localStorage.getItem('dv-settings')!).state.theme).toBe('dark');
  });
});
