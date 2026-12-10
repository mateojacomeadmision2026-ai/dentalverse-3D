import * as THREE from 'three';
import { parseFdi, teethForDentition, type Dentition } from '../lib/fdi';
import { morphologyFor } from '../content/teeth';

export interface ToothPlacement {
  fdi: number;
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  distalSign: 1 | -1;
}

/** Curva media de arcada (hemiarcada izquierda del paciente, +x), en mm. */
const UPPER_POINTS: [number, number][] = [
  [0, 0], [8, -1.6], [15, -5.2], [20, -11], [23.2, -18], [25.6, -26], [27.2, -36], [28.2, -46], [28.8, -56], [29.2, -66], [29.4, -76],
];

export function archCurve(arch: 'upper' | 'lower', dentition: Dentition): THREE.CatmullRomCurve3 {
  const s = (arch === 'upper' ? 1 : 0.92) * (dentition === 'primary' ? 0.78 : 1);
  return new THREE.CatmullRomCurve3(UPPER_POINTS.map(([x, z]) => new THREE.Vector3(x * s, 0, z * s)), false, 'centripetal');
}

/**
 * Coloca cada diente a lo largo de la curva según la suma de sus diámetros mesiodistales,
 * orientando +z hacia vestibular y +y hacia oclusal (invertido en la arcada superior).
 */
export function layoutArch(dentition: Dentition, gap = 0.25): ToothPlacement[] {
  const { upper, lower } = teethForDentition(dentition);
  const out: ToothPlacement[] = [];
  for (const arch of ['upper', 'lower'] as const) {
    const curve = archCurve(arch, dentition);
    const length = curve.getLength();
    const list = arch === 'upper' ? upper : lower;
    for (const fdi of list) {
      const { side, position } = parseFdi(fdi);
      // distancia acumulada desde la línea media
      let s = 0;
      const quadrantBase = Math.floor(fdi / 10) * 10;
      for (let p = 1; p < position; p++) s += morphologyFor(quadrantBase + p).md + gap;
      const m = morphologyFor(fdi);
      s += m.md / 2 + gap / 2;
      const u = Math.min(1, s / length);
      const pt = curve.getPointAt(u);
      const tan = curve.getTangentAt(u);
      const mirror = side === 'right' ? -1 : 1;
      pt.x *= mirror; tan.x *= mirror;
      // normal horizontal hacia vestibular (fuera de la arcada)
      let n = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const center = new THREE.Vector3(0, 0, -30);
      if (n.dot(pt.clone().sub(center)) < 0) n = n.negate();
      const yAxis = new THREE.Vector3(0, arch === 'upper' ? -1 : 1, 0);
      const zAxis = n;
      const xAxis = new THREE.Vector3().crossVectors(yAxis, zAxis).normalize();
      const basis = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
      const q = new THREE.Quaternion().setFromRotationMatrix(basis);
      const distalSign: 1 | -1 = xAxis.dot(tan) >= 0 ? 1 : -1;
      // Plano oclusal en y=0: la corona termina a ±0.3 mm. Resalte superior leve.
      const yOff = (m.crownHeight + 0.3) * (arch === 'upper' ? 1 : -1);
      const position3 = new THREE.Vector3(pt.x, yOff, pt.z + (arch === 'upper' ? 1.2 : 0));
      out.push({ fdi, position: position3, quaternion: q, distalSign });
    }
  }
  return out;
}
