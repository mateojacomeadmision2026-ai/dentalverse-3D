import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { toothGeometry } from './toothGeometry';
import { morphologyFor } from '../content/teeth';
import { TISSUE_COLORS, LAYER_INFO, type Layer } from './materials';

export interface DetailOptions {
  visible: Record<Layer, boolean>;
  enamelOpacity: number;
  rootOpacity: number;
  /** -1..1: posición del plano de corte vestibulolingual; null = sin corte */
  section: number | null;
  sectionAxis: 'mesiodistal' | 'vestibulolingual';
  labels: boolean;
}

export function ToothDetailScene({ fdi, segments, options, selectedLayer, onSelectLayer }: {
  fdi: number; segments: number; options: DetailOptions; selectedLayer: Layer | null; onSelectLayer: (l: Layer) => void;
}) {
  const m = morphologyFor(fdi);
  const g = toothGeometry(m, segments, 1);
  const { gl } = useThree();
  useEffect(() => { gl.localClippingEnabled = true; }, [gl]);

  const maxRoot = Math.max(...m.roots.map((r) => r.length));
  const centerY = (m.crownHeight - maxRoot) / 2;

  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), []);
  const halfExtent = options.sectionAxis === 'vestibulolingual' ? m.bl / 2 : m.md / 2;
  if (options.section !== null) {
    if (options.sectionAxis === 'vestibulolingual') plane.normal.set(0, 0, -1);
    else plane.normal.set(-1, 0, 0);
    plane.constant = options.section * halfExtent;
  }
  const clipping = options.section !== null ? [plane] : [];

  const layerMesh = (layer: Layer, geo: THREE.BufferGeometry, color: string, opacity: number, order: number, physical = false) => {
    if (!options.visible[layer]) return null;
    const sel = selectedLayer === layer;
    const transparent = opacity < 1;
    const props = {
      color, transparent, opacity, depthWrite: !transparent, clippingPlanes: clipping,
      side: clipping.length ? THREE.DoubleSide : THREE.FrontSide,
      emissive: '#0a84ff', emissiveIntensity: sel ? 0.25 : 0,
    };
    return (
      <mesh geometry={geo} renderOrder={order} onClick={(e) => { e.stopPropagation(); onSelectLayer(layer); }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
        {physical
          ? <meshPhysicalMaterial {...props} roughness={0.25} clearcoat={0.7} clearcoatRoughness={0.2} />
          : <meshStandardMaterial {...props} roughness={0.5} />}
      </mesh>
    );
  };

  return (
    <group position={[0, -centerY, 0]}>
      {layerMesh('pulp', g.pulp, TISSUE_COLORS.pulp, 1, 1)}
      {layerMesh('dentin', g.dentin, TISSUE_COLORS.dentin, 1, 2)}
      {layerMesh('root', g.root, TISSUE_COLORS.root, options.rootOpacity, 3)}
      {layerMesh('enamel', g.enamel, TISSUE_COLORS.enamel, options.enamelOpacity, 4, true)}
      {options.labels && (
        <>
          <Label pos={[m.md / 2 + 3, m.crownHeight * 0.75, 0]} text="Corona" />
          <Label pos={[m.md / 2 + 3, 0, 0]} text="Línea cervical (UAC)" />
          <Label pos={[m.md / 2 + 3, -maxRoot * 0.5, 0]} text="Raíz" />
          <Label pos={[m.md / 2 + 2, -maxRoot, 0]} text="Ápice" />
          {m.roots.length > 1 && <Label pos={[-(m.md / 2 + 3), -maxRoot * 0.28, 0]} text="Zona de furca" />}
          {selectedLayer && <Label pos={[0, m.crownHeight + 3.5, 0]} text={LAYER_INFO[selectedLayer].name} strong />}
        </>
      )}
      {/* Referencia de la línea cervical */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <ringGeometry args={[Math.max(m.cervMd, m.cervBl) / 2 + 1.2, Math.max(m.cervMd, m.cervBl) / 2 + 1.35, 48]} />
        <meshBasicMaterial color="#0a84ff" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Label({ pos, text, strong }: { pos: [number, number, number]; text: string; strong?: boolean }) {
  return (
    <Html position={pos} center distanceFactor={42} zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
      <span className={`whitespace-nowrap rounded-md px-1.5 py-0.5 text-[11px] font-semibold shadow ${strong ? 'bg-sky-500 text-white' : 'bg-white/85 text-slate-700'}`}>{text}</span>
    </Html>
  );
}
