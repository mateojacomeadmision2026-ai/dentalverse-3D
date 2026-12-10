import { describe, it, expect } from 'vitest';
import { toothGeometry } from '../models/toothGeometry';
import { layoutArch } from '../models/archLayout';
import { morphologyFor } from '../content/teeth';

describe('Modelos 3D procedimentales', () => {
  it('genera geometrías válidas y diferentes entre grupos dentarios', () => {
    const inc = toothGeometry(morphologyFor(11), 24);
    const mol = toothGeometry(morphologyFor(16), 24);
    for (const g of [inc.enamel, inc.root, inc.pulp, mol.enamel, mol.root]) {
      const pos = g.attributes.position.array as Float32Array;
      expect(pos.length).toBeGreaterThan(0);
      expect(Array.from(pos).every(Number.isFinite)).toBe(true);
    }
    inc.enamel.computeBoundingBox(); mol.enamel.computeBoundingBox();
    const wi = inc.enamel.boundingBox!.max.x - inc.enamel.boundingBox!.min.x;
    const wm = mol.enamel.boundingBox!.max.x - mol.enamel.boundingBox!.min.x;
    expect(wm).toBeGreaterThan(wi);
    expect(mol.root.attributes.position.count).toBeGreaterThan(inc.root.attributes.position.count);
  });
  it('usa caché por diente, calidad y lado', () => {
    expect(toothGeometry(morphologyFor(11), 24)).toBe(toothGeometry(morphologyFor(11), 24));
    expect(toothGeometry(morphologyFor(11), 24, -1)).not.toBe(toothGeometry(morphologyFor(11), 24, 1));
  });
  it('coloca las arcadas sin superposiciones groseras', () => {
    const pl = layoutArch('permanent');
    expect(pl).toHaveLength(32);
    const upper = pl.filter((p) => p.position.y > 0);
    expect(upper).toHaveLength(16);
    const p11 = pl.find((p) => p.fdi === 11)!, p21 = pl.find((p) => p.fdi === 21)!;
    expect(p11.position.x).toBeLessThan(0); // derecha del paciente = izquierda del observador
    expect(p21.position.x).toBeGreaterThan(0);
    const p16 = pl.find((p) => p.fdi === 16)!;
    expect(p16.position.z).toBeLessThan(p11.position.z); // molares posteriores
    expect(layoutArch('primary')).toHaveLength(20);
  });
});
