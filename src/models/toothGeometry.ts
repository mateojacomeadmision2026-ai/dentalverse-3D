import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { ToothMorphology, RootSpec } from '../content/teeth';

/**
 * Generador procedimental de dientes. Cada pieza se construye a partir de su morfología
 * (dimensiones, cúspides y raíces), de modo que incisivos, caninos, premolares y molares
 * tienen geometrías distintas. Coordenadas locales (mm):
 *  - origen en el centro de la línea cervical (unión amelocementaria),
 *  - +y hacia oclusal/incisal, +z hacia vestibular, ±x mesiodistal (distalSign indica el sentido distal).
 */

export interface ToothGeometrySet {
  enamel: THREE.BufferGeometry;
  dentin: THREE.BufferGeometry;
  root: THREE.BufferGeometry;
  pulp: THREE.BufferGeometry;
  height: number;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const spow = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);

interface CrownOpts { shrink: number; heightScale: number; cuspScale: number }

function exponents(m: ToothMorphology) {
  switch (m.form) {
    case 'incisor': return { ex: 0.62, ez: 0.85, eyTop: 0.32, eyBot: 0.85 };
    case 'canine': return { ex: 0.8, ez: 0.85, eyTop: 0.6, eyBot: 0.85 };
    case 'premolar': return { ex: 0.8, ez: 0.8, eyTop: 0.5, eyBot: 0.85 };
    default: return { ex: 0.62, ez: 0.7, eyTop: 0.42, eyBot: 0.85 };
  }
}

function buildCrown(m: ToothMorphology, segments: number, distalSign: number, o: CrownOpts): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(1, segments, Math.round(segments * 0.8));
  const pos = g.attributes.position as THREE.BufferAttribute;
  const { ex, ez, eyTop, eyBot } = exponents(m);
  const W = (m.md / 2) * o.shrink, D = (m.bl / 2) * o.shrink;
  const cW = (m.cervMd / 2) * o.shrink, cD = (m.cervBl / 2) * o.shrink;
  const H = m.crownHeight * o.heightScale;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const px = spow(v.x, ex);
    const pz = spow(v.z, ez);
    const py = v.y > 0 ? Math.pow(v.y, eyTop) : -Math.pow(-v.y, eyBot);
    const t = (py + 1) / 2;
    const wx = lerp(cW, W, smooth(0, 0.55, t));
    const wz = lerp(cD, D, smooth(0, 0.42, t));
    let x = px * wx;
    let z = pz * wz;
    let y = t * H;

    if (m.form === 'incisor' || m.form === 'canine') {
      // Adelgazamiento vestibulolingual hacia el borde incisal y cíngulo lingual.
      const thin = lerp(1, m.form === 'incisor' ? 0.2 : 0.35, smooth(0.42, 1, t));
      z = z * thin;
      z -= (1 - thin) * D * 0.15; // ligera inclinación lingual del borde
      const tip = m.incisalEdge;
      if (tip > 0) {
        const narrow = lerp(1, 0.42, smooth(0.55, 1, t) * tip);
        // Cúspide desplazada a mesial: vertiente mesial más corta (caninos permanentes).
        const asym = -0.12 * tip * distalSign;
        x = x * narrow + asym * W * smooth(0.6, 1, t);
        y += H * 0.08 * tip * Math.exp(-(px * px) / 0.12) * smooth(0.55, 1, t);
      }
      // Ángulos incisales: distal más redondeado.
      if (m.form === 'incisor' && px * distalSign > 0.6) y -= H * 0.05 * smooth(0.85, 1, t);
    } else {
      // Superficie oclusal con cúspides y fosa central.
      const w = smooth(0.5, 1, t);
      let bump = 0;
      const ud = px * distalSign;
      for (const c of m.cusps) {
        const d2 = (ud - c.x) ** 2 + (pz - c.z) ** 2;
        bump += c.h * Math.exp(-d2 / (c.s * c.s));
      }
      const fossa = 0.9 * Math.exp(-(px * px + pz * pz) / 0.08);
      y += w * (bump - fossa) * o.cuspScale;
    }
    pos.setXYZ(i, x, y, z);
  }
  return finalize(g);
}

function buildRoot(m: ToothMorphology, root: RootSpec, segments: number, distalSign: number, opts: { radiusScale: number; minRadius: number; lengthScale: number; top: number }): THREE.BufferGeometry {
  const radial = Math.max(10, Math.round(segments / 2.5));
  const g = new THREE.CylinderGeometry(1, 1, 1, radial, Math.max(8, Math.round(segments / 3)), false);
  const pos = g.attributes.position as THREE.BufferAttribute;
  const L = root.length * opts.lengthScale;
  const baseX = root.x * (m.cervMd / 2) * distalSign;
  const baseZ = root.z * (m.cervBl / 2);
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const t = 0.5 - v.y; // 0 cervical, 1 apical
    const taper = Math.max(0.1, 1 - Math.pow(t, 1.35) * 0.86);
    const rx = Math.max(opts.minRadius, root.rx * opts.radiusScale * taper);
    const rz = Math.max(opts.minRadius, root.rz * opts.radiusScale * taper);
    const x = v.x * rx + baseX + (root.spreadX * distalSign) * t * t + root.curve * distalSign * Math.pow(t, 2.6);
    const z = v.z * rz + baseZ + root.spreadZ * t * t;
    const y = opts.top - t * L;
    pos.setXYZ(i, x, y, z);
  }
  return finalize(g);
}

function finalize(g: THREE.BufferGeometry): THREE.BufferGeometry {
  g.deleteAttribute('normal');
  g.deleteAttribute('uv');
  const merged = mergeVertices(g, 1e-4);
  merged.computeVertexNormals();
  merged.computeBoundingSphere();
  g.dispose();
  return merged;
}

const cache = new Map<string, ToothGeometrySet>();

export function toothGeometry(m: ToothMorphology, segments: number, distalSign: 1 | -1 = 1): ToothGeometrySet {
  const key = `${m.key}|${segments}|${distalSign}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const H = m.crownHeight;
  const enamel = buildCrown(m, segments, distalSign, { shrink: 1, heightScale: 1, cuspScale: 1 });
  const dentin = buildCrown(m, segments, distalSign, { shrink: 0.84, heightScale: 0.88, cuspScale: 0.85 });
  const chamber = buildCrown(m, Math.max(18, Math.round(segments * 0.6)), distalSign, { shrink: 0.42, heightScale: 0.55, cuspScale: 0.55 });
  const roots = m.roots.map((r) => buildRoot(m, r, segments, distalSign, { radiusScale: 1, minRadius: 0.35, lengthScale: 1, top: H * 0.22 }));
  const canals = m.roots.map((r) => buildRoot(m, r, segments, distalSign, { radiusScale: 0.24, minRadius: 0.18, lengthScale: 0.97, top: H * 0.3 }));
  const root = roots.length > 1 ? mergeGeometries(roots)! : roots[0];
  const pulp = mergeGeometries([chamber, ...canals])!;
  root.computeBoundingSphere();
  pulp.computeBoundingSphere();
  const maxRoot = Math.max(...m.roots.map((r) => r.length));
  const set: ToothGeometrySet = { enamel, dentin, root, pulp, height: H + maxRoot };
  cache.set(key, set);
  return set;
}

export function clearGeometryCache() {
  cache.forEach((s) => { s.enamel.dispose(); s.dentin.dispose(); s.root.dispose(); s.pulp.dispose(); });
  cache.clear();
}
