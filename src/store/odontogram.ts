import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as O from '../lib/odontogram';
import type { Dentition } from '../lib/fdi';

interface OdontogramState {
  chart: O.Odontogram;
  past: O.Odontogram[];
  apply: (fn: (o: O.Odontogram) => O.Odontogram) => boolean;
  undo: () => void;
  reset: (patient: string, dentition: Dentition | 'mixed') => void;
  load: (o: O.Odontogram) => void;
  rename: (patient: string) => void;
}

export const useOdontogram = create<OdontogramState>()(
  persist(
    (set, get) => ({
      chart: O.createOdontogram('Paciente ficticio de práctica', 'permanent'),
      past: [],
      apply: (fn) => {
        const prev = get().chart;
        const next = fn(prev);
        if (next === prev) return false;
        set({ chart: next, past: [prev, ...get().past].slice(0, 50) });
        return true;
      },
      undo: () => {
        const [last, ...rest] = get().past;
        if (last) set({ chart: last, past: rest });
      },
      reset: (patient, dentition) => set({ chart: O.createOdontogram(patient, dentition), past: [] }),
      load: (chart) => set({ chart, past: [] }),
      rename: (patient) => set((s) => ({ chart: { ...s.chart, patient } })),
    }),
    { name: 'dv-odontogram', version: 1, partialize: (s) => ({ chart: s.chart }) },
  ),
);
