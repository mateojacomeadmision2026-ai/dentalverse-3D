export type Quality = 'low' | 'medium' | 'high';
export type QualityPref = 'auto' | Quality;

export interface QualityProfile {
  quality: Quality;
  dpr: [number, number];
  segments: number;
  antialias: boolean;
  shadows: boolean;
}

export function detectQuality(nav: Partial<Navigator & { deviceMemory?: number }> = typeof navigator !== 'undefined' ? navigator : {}): Quality {
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = (nav as { deviceMemory?: number }).deviceMemory ?? 4;
  const ua = nav.userAgent ?? '';
  const mobile = /iPhone|iPad|iPod|Android|Mobile/i.test(ua);
  if (cores <= 4 || mem <= 2) return 'low';
  if (mobile) return 'medium';
  return 'high';
}

export function qualityProfile(q: Quality): QualityProfile {
  switch (q) {
    case 'low': return { quality: q, dpr: [1, 1.25], segments: 28, antialias: false, shadows: false };
    case 'medium': return { quality: q, dpr: [1, 1.75], segments: 44, antialias: true, shadows: false };
    default: return { quality: q, dpr: [1, 2], segments: 64, antialias: true, shadows: true };
  }
}

export function resolveQuality(pref: QualityPref): Quality {
  return pref === 'auto' ? detectQuality() : pref;
}

export function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
