import { describe, it, expect } from 'vitest';
import { MODULES, AREAS, ITINERARIES } from '../content/curriculum';
import { CASES } from '../content/cases';
import { BIBLIOGRAPHY } from '../content/bibliography';
import { HISTO_STRUCTURES } from '../content/histology';
import { ALL_MORPHOLOGIES, morphologyFor } from '../content/teeth';
import { ROADMAP } from '../content/roadmap';
import { allTeeth, isValidFdi, toothClass } from '../lib/fdi';
import { caseOdontogram } from '../features/cases/CasePlayer';
import { search } from '../lib/search';

const refIds = new Set(BIBLIOGRAPHY.map((r) => r.id));
const unique = (xs: string[]) => new Set(xs).size === xs.length;

describe('Integridad de datos académicos', () => {
  it('ids únicos en todas las colecciones', () => {
    expect(unique(MODULES.map((m) => m.id))).toBe(true);
    expect(unique(AREAS.map((a) => a.id))).toBe(true);
    expect(unique(CASES.map((c) => c.id))).toBe(true);
    expect(unique(BIBLIOGRAPHY.map((r) => r.id))).toBe(true);
    expect(unique(MODULES.flatMap((m) => m.quiz.map((q) => q.id)))).toBe(true);
    for (const m of MODULES) expect(unique(m.lessons.map((l) => l.id))).toBe(true);
  });
  it('cada módulo pertenece a un área existente y tiene lecciones y cuestionario', () => {
    for (const m of MODULES) {
      expect(AREAS.some((a) => a.id === m.areaId)).toBe(true);
      expect(m.lessons.length).toBeGreaterThan(0);
      expect(m.quiz.length).toBeGreaterThanOrEqual(4);
    }
    for (const a of AREAS) expect(MODULES.some((m) => m.areaId === a.id)).toBe(true);
  });
  it('las respuestas correctas existen y las opciones no se repiten', () => {
    for (const q of MODULES.flatMap((m) => m.quiz)) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(unique(q.options)).toBe(true);
      expect(q.explanation.length).toBeGreaterThan(5);
    }
  });
  it('todas las referencias bibliográficas existen', () => {
    for (const l of MODULES.flatMap((m) => m.lessons)) for (const r of l.refs) expect(refIds.has(r), r).toBe(true);
    for (const c of CASES) for (const r of c.refs) expect(refIds.has(r), r).toBe(true);
    for (const h of HISTO_STRUCTURES) for (const r of h.refs) expect(refIds.has(r), r).toBe(true);
  });
  it('los itinerarios referencian módulos existentes y cubren todos', () => {
    const ids = ITINERARIES.flatMap((i) => i.moduleIds);
    for (const id of ids) expect(MODULES.some((m) => m.id === id)).toBe(true);
    expect(new Set(ids).size).toBe(MODULES.length);
  });
  it('los casos usan dientes FDI válidos y tienen al menos una opción correcta por paso', () => {
    for (const c of CASES) {
      for (const f of c.odontogram) expect(isValidFdi(f.fdi)).toBe(true);
      for (const s of c.studies) for (const t of s.teeth) expect(isValidFdi(t)).toBe(true);
      for (const s of c.steps) {
        const n = s.options.filter((o) => o.correct).length;
        if (s.multiple) expect(n).toBeGreaterThanOrEqual(1); else expect(n).toBe(1);
      }
      expect(() => caseOdontogram(c)).not.toThrow();
      expect(c.rubric.length).toBeGreaterThan(0);
    }
  });
  it('existe morfología coherente para los 52 dientes', () => {
    for (const fdi of [...allTeeth('permanent'), ...allTeeth('primary')]) {
      const m = morphologyFor(fdi);
      expect(m.form).toBe(toothClass(fdi));
      expect(m.roots.length).toBeGreaterThan(0);
      expect(m.cervMd).toBeLessThan(m.md + 0.01);
    }
    expect(ALL_MORPHOLOGIES).toHaveLength(26);
  });
  it('los molares tienen más raíces que los incisivos (geometrías diferenciadas)', () => {
    expect(morphologyFor(16).roots).toHaveLength(3);
    expect(morphologyFor(46).roots).toHaveLength(2);
    expect(morphologyFor(11).roots).toHaveLength(1);
    expect(morphologyFor(14).roots).toHaveLength(2);
    expect(morphologyFor(46).cusps).toHaveLength(5);
  });
  it('el mapa de módulos solo enlaza rutas para módulos disponibles o parciales', () => {
    for (const r of ROADMAP) if (r.status === 'planificado') expect(r.route).toBeUndefined();
  });
  it('el buscador encuentra dientes, lecciones y casos', () => {
    expect(search('36')[0].to).toContain('diente=36');
    expect(search('carabelli').length).toBeGreaterThan(0);
    expect(search('pericoronaritis').some((r) => r.kind === 'Caso')).toBe(true);
    expect(search('ODONTOBLASTOS').some((r) => r.kind === 'Histología')).toBe(true);
    expect(search('')).toEqual([]);
  });
});
