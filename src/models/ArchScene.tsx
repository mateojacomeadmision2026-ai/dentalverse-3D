import { useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import { layoutArch, archCurve } from './archLayout';
import { toothGeometry } from './toothGeometry';
import { morphologyFor } from '../content/teeth';
import { TISSUE_COLORS } from './materials';
import type { Dentition } from '../lib/fdi';

interface Props {
  dentition: Dentition;
  segments: number;
  selected: number | null;
  onSelect: (fdi: number) => void;
  showGingiva: boolean;
  showBone: boolean;
  showLabels: boolean;
  isolate: boolean;
  showUpper: boolean;
  showLower: boolean;
}

function SupportTissue({ arch, dentition, kind }: { arch: 'upper' | 'lower'; dentition: Dentition; kind: 'gingiva' | 'bone' }) {
  const geo = useMemo(() => {
    const base = archCurve(arch, dentition);
    const len = base.getLength();
    const pts: THREE.Vector3[] = [];
    // Curva completa: hemiarcada derecha (espejo) + izquierda.
    const n = 40;
    const sign = arch === 'upper' ? 1 : -1;
    const scale = dentition === 'primary' ? 0.62 : 1;
    const y = sign * (kind === 'gingiva' ? 10 * scale : 17 * scale);
    const usable = dentition === 'primary' ? 0.62 : 0.9;
    for (let i = n; i >= 0; i--) { const p = base.getPointAt((i / n) * usable); pts.push(new THREE.Vector3(-p.x, y, p.z + (arch === 'upper' ? 1.2 : 0))); }
    for (let i = 1; i <= n; i++) { const p = base.getPointAt((i / n) * usable); pts.push(new THREE.Vector3(p.x, y, p.z + (arch === 'upper' ? 1.2 : 0))); }
    void len;
    const curve = new THREE.CatmullRomCurve3(pts);
    const radius = kind === 'gingiva' ? 5.2 * scale : 7.5 * scale;
    const g = new THREE.TubeGeometry(curve, 120, radius, 16, false);
    g.scale(1, kind === 'gingiva' ? 0.7 : 1.15, 1);
    return g;
  }, [arch, dentition, kind]);
  return (
    <mesh geometry={geo} renderOrder={kind === 'bone' ? 1 : 2}>
      <meshStandardMaterial color={kind === 'gingiva' ? TISSUE_COLORS.gingiva : TISSUE_COLORS.bone} transparent opacity={kind === 'gingiva' ? 0.55 : 0.35} depthWrite={false} roughness={0.7} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function ArchScene({ dentition, segments, selected, onSelect, showGingiva, showBone, showLabels, isolate, showUpper, showLower }: Props) {
  const placements = useMemo(() => layoutArch(dentition), [dentition]);
  const [hover, setHover] = useState<number | null>(null);

  return (
    <group position={[0, 0, 30 * (dentition === 'primary' ? 0.78 : 1)]}>
      {placements.map((pl) => {
        const upper = pl.position.y > 0;
        if ((upper && !showUpper) || (!upper && !showLower)) return null;
        const m = morphologyFor(pl.fdi);
        const g = toothGeometry(m, segments, pl.distalSign);
        const isSel = selected === pl.fdi;
        const dim = isolate && selected !== null && !isSel;
        const highlight = isSel ? 0.35 : hover === pl.fdi ? 0.18 : 0;
        const onClick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); onSelect(pl.fdi); };
        return (
          <group key={pl.fdi} position={pl.position} quaternion={pl.quaternion}
            onClick={onClick}
            onPointerOver={(e) => { e.stopPropagation(); setHover(pl.fdi); document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { setHover(null); document.body.style.cursor = ''; }}>
            <mesh geometry={g.enamel} renderOrder={3}>
              <meshPhysicalMaterial color={TISSUE_COLORS.enamel} roughness={0.3} clearcoat={0.5} emissive="#0a84ff" emissiveIntensity={highlight} transparent={dim} opacity={dim ? 0.12 : 1} depthWrite={!dim} />
            </mesh>
            <mesh geometry={g.root} renderOrder={3}>
              <meshStandardMaterial color={TISSUE_COLORS.root} roughness={0.55} emissive="#0a84ff" emissiveIntensity={highlight} transparent={dim} opacity={dim ? 0.1 : 1} depthWrite={!dim} />
            </mesh>
            {showLabels && (
              <Html position={[0, -3.5, m.bl / 2 + 1.5]} center distanceFactor={90} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
                <span className={`select-none rounded-md px-1 text-[10px] font-bold ${isSel ? 'bg-sky-500 text-white' : 'bg-white/80 text-slate-700'}`}>{pl.fdi}</span>
              </Html>
            )}
          </group>
        );
      })}
      {showGingiva && showUpper && <SupportTissue arch="upper" dentition={dentition} kind="gingiva" />}
      {showGingiva && showLower && <SupportTissue arch="lower" dentition={dentition} kind="gingiva" />}
      {showBone && showUpper && <SupportTissue arch="upper" dentition={dentition} kind="bone" />}
      {showBone && showLower && <SupportTissue arch="lower" dentition={dentition} kind="bone" />}
    </group>
  );
}
