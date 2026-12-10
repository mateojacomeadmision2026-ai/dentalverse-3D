import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { QualityPref } from '../lib/device';

export type Theme = 'system' | 'light' | 'dark';
export type MotionPref = 'system' | 'reduce' | 'full';
export type DetailLevel = 'basic' | 'intermediate' | 'advanced';

interface SettingsState {
  theme: Theme;
  motion: MotionPref;
  quality: QualityPref;
  detail: DetailLevel;
  onboarded: boolean;
  setTheme: (t: Theme) => void;
  setMotion: (m: MotionPref) => void;
  setQuality: (q: QualityPref) => void;
  setDetail: (d: DetailLevel) => void;
  setOnboarded: (v: boolean) => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      theme: 'system',
      motion: 'system',
      quality: 'auto',
      detail: 'intermediate',
      onboarded: false,
      setTheme: (theme) => set({ theme }),
      setMotion: (motion) => set({ motion }),
      setQuality: (quality) => set({ quality }),
      setDetail: (detail) => set({ detail }),
      setOnboarded: (onboarded) => set({ onboarded }),
    }),
    { name: 'dv-settings', version: 1 },
  ),
);

export function prefersReducedMotion(pref: MotionPref): boolean {
  if (pref === 'reduce') return true;
  if (pref === 'full') return false;
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function isDark(theme: Theme): boolean {
  if (theme === 'dark') return true;
  if (theme === 'light') return false;
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;
}
