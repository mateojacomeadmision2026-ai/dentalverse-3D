import { describe, it, expect } from 'vitest';
import * as O from '../lib/odontogram';

const t0 = new Date('2026-01-01T00:00:00Z');

describe('Odontograma: registro de superficies', () => {
  it('registra, reemplaza y elimina condiciones de forma inmutable', () => {
    const a = O.createOdontogram('Ficticio', 'permanent', t0);
    const b = O.setSurface(a, 16, 'O', 'caries', t0);
    expect(a.teeth['16']).toBeUndefined();
    expect(b.teeth['16'].surfaces.O).toBe('caries');
    const c = O.setSurface(b, 16, 'O', 'resina', t0);
    expect(c.teeth['16'].surfaces.O).toBe('resina');
    expect(c.history[0].description).toContain('antes: Caries');
    const d = O.setSurface(c, 16, 'O', null, t0);
    expect(d.teeth['16']).toBeUndefined();
    expect(d.history).toHaveLength(3);
  });
  it('no crea historial si no hay cambio', () => {
    const a = O.setSurface(O.createOdontogram('x'), 11, 'V', 'resina');
    expect(O.setSurface(a, 11, 'V', 'resina')).toBe(a);
  });
  it('rechaza dientes y superficies inválidos', () => {
    const a = O.createOdontogram('x');
    expect(() => O.setSurface(a, 19, 'O', 'caries')).toThrow();
    expect(() => O.setSurface(a, 11, 'X' as O.Surface, 'caries')).toThrow();
  });
  it('un diente ausente no admite superficies y borra las previas', () => {
    let a = O.setSurface(O.createOdontogram('x'), 26, 'M', 'caries');
    a = O.setStatus(a, 26, 'ausente');
    expect(a.teeth['26'].surfaces).toEqual({});
    expect(() => O.setSurface(a, 26, 'O', 'caries')).toThrow();
  });
  it('nombra superficies según grupo y arcada', () => {
    expect(O.surfaceLabel(11, 'O')).toBe('Incisal');
    expect(O.surfaceLabel(16, 'O')).toBe('Oclusal');
    expect(O.surfaceLabel(16, 'L')).toBe('Palatina');
    expect(O.surfaceLabel(46, 'L')).toBe('Lingual');
    expect(O.surfaceCode(21, 'L')).toBe('P');
    expect(O.surfaceCode(33, 'O')).toBe('I');
  });
  it('gestiona notas y restablecimiento', () => {
    let a = O.setNote(O.createOdontogram('x'), 11, '  fisura  ');
    expect(a.teeth['11'].note).toBe('fisura');
    a = O.clearTooth(a, 11);
    expect(a.teeth['11']).toBeUndefined();
  });
  it('calcula CPO-D y ceo-d', () => {
    let a = O.createOdontogram('x', 'mixed');
    a = O.setSurface(a, 16, 'O', 'caries');
    a = O.setSurface(a, 16, 'M', 'resina'); // cariado prevalece
    a = O.setStatus(a, 36, 'ausente');
    a = O.setSurface(a, 46, 'O', 'amalgama');
    a = O.setSurface(a, 26, 'O', 'sellante'); // el sellante no cuenta como obturado
    a = O.setSurface(a, 75, 'O', 'caries');
    a = O.setStatus(a, 84, 'extraccion-indicada');
    const s = O.summarize(a);
    expect(s.cpod).toEqual({ c: 1, p: 1, o: 1, total: 3 });
    expect(s.ceod).toEqual({ c: 1, e: 1, o: 0, total: 2 });
  });
});

describe('Odontograma: exportación e importación JSON', () => {
  it('hace ida y vuelta sin pérdida', () => {
    let a = O.createOdontogram('Paciente ficticio', 'primary', t0);
    a = O.setSurface(a, 54, 'O', 'caries', t0);
    a = O.setStatus(a, 61, 'erupcion', t0);
    const b = O.importOdontogram(O.exportOdontogram(a));
    expect(b.teeth).toEqual(a.teeth);
    expect(b.patient).toBe('Paciente ficticio');
    expect(b.history).toHaveLength(2);
  });
  it('rechaza datos corruptos o inválidos', () => {
    expect(() => O.importOdontogram('no json')).toThrow(O.OdontogramImportError);
    expect(() => O.importOdontogram('{"version":2}')).toThrow(/Versión/);
    const base = { version: 1, patient: 'x', dentition: 'permanent', teeth: {} };
    expect(() => O.importOdontogram(JSON.stringify({ ...base, teeth: { 19: { status: 'sano', surfaces: {} } } }))).toThrow(/Diente/);
    expect(() => O.importOdontogram(JSON.stringify({ ...base, teeth: { 11: { status: 'raro', surfaces: {} } } }))).toThrow(/Estado/);
    expect(() => O.importOdontogram(JSON.stringify({ ...base, teeth: { 11: { status: 'sano', surfaces: { Z: 'caries' } } } }))).toThrow(/Superficie/);
    expect(() => O.importOdontogram(JSON.stringify({ ...base, teeth: { 11: { status: 'sano', surfaces: { O: 'oro' } } } }))).toThrow(/Condición/);
  });
});
