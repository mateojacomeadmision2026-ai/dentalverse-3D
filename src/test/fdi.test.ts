import { describe, it, expect } from 'vitest';
import * as F from '../lib/fdi';

describe('Numeración FDI', () => {
  it('valida números permanentes y temporales', () => {
    expect(F.isValidFdi(11)).toBe(true);
    expect(F.isValidFdi(48)).toBe(true);
    expect(F.isValidFdi(85)).toBe(true);
    for (const bad of [10, 19, 49, 56, 86, 90, 0, 11.5, -11, 100]) expect(F.isValidFdi(bad)).toBe(false);
  });
  it('genera 32 permanentes y 20 temporales sin duplicados', () => {
    const p = F.allTeeth('permanent'), t = F.allTeeth('primary');
    expect(p).toHaveLength(32); expect(new Set(p).size).toBe(32);
    expect(t).toHaveLength(20); expect(new Set(t).size).toBe(20);
  });
  it('ordena el odontograma desde la vista del operador', () => {
    const { upper, lower } = F.teethForDentition('permanent');
    expect(upper.slice(0, 3)).toEqual([18, 17, 16]);
    expect(upper.slice(7, 9)).toEqual([11, 21]);
    expect(lower[0]).toBe(48);
    expect(lower.at(-1)).toBe(38);
  });
  it('interpreta cuadrante, arcada y lado', () => {
    expect(F.parseFdi(36)).toMatchObject({ quadrant: 3, position: 6, arch: 'lower', side: 'left', dentition: 'permanent' });
    expect(F.parseFdi(55)).toMatchObject({ arch: 'upper', side: 'right', dentition: 'primary' });
    expect(() => F.parseFdi(99)).toThrow();
  });
  it('clasifica grupos dentarios', () => {
    expect(F.toothClass(11)).toBe('incisor');
    expect(F.toothClass(43)).toBe('canine');
    expect(F.toothClass(25)).toBe('premolar');
    expect(F.toothClass(37)).toBe('molar');
    expect(F.toothClass(74)).toBe('molar');
    expect(F.toothClass(53)).toBe('canine');
  });
  it('convierte a Universal', () => {
    expect(F.fdiToUniversal(18)).toBe('1');
    expect(F.fdiToUniversal(11)).toBe('8');
    expect(F.fdiToUniversal(21)).toBe('9');
    expect(F.fdiToUniversal(28)).toBe('16');
    expect(F.fdiToUniversal(38)).toBe('17');
    expect(F.fdiToUniversal(48)).toBe('32');
    expect(F.fdiToUniversal(55)).toBe('A');
    expect(F.fdiToUniversal(65)).toBe('J');
    expect(F.fdiToUniversal(75)).toBe('K');
    expect(F.fdiToUniversal(85)).toBe('T');
    const all = [...F.allTeeth('permanent'), ...F.allTeeth('primary')].map(F.fdiToUniversal);
    expect(new Set(all).size).toBe(52);
  });
  it('calcula contralateral, antagonista y sucesor', () => {
    expect(F.contralateral(16)).toBe(26);
    expect(F.antagonist(16)).toBe(46);
    expect(F.antagonist(73)).toBe(63);
    expect(F.permanentSuccessor(85)).toBe(45);
    expect(() => F.permanentSuccessor(11)).toThrow();
  });
  it('nombra los dientes en español', () => {
    expect(F.toothName(36)).toBe('Primer molar inferior izquierdo');
    expect(F.toothName(51)).toBe('Incisivo central temporal superior derecho');
  });
});
