import * as THREE from 'three';

export const TISSUE_COLORS = {
  enamel: '#f6f2e9',
  dentin: '#ead39b',
  root: '#dcc286',
  pulp: '#d4505e',
  gingiva: '#e88a9a',
  bone: '#efe6d2',
} as const;

export type Layer = 'enamel' | 'dentin' | 'root' | 'pulp';

export const LAYER_INFO: Record<Layer, { name: string; text: string }> = {
  enamel: { name: 'Esmalte', text: 'Cubre la corona anatómica. Tejido acelular, el más mineralizado del organismo (~96 % mineral).' },
  dentin: { name: 'Dentina coronaria', text: 'Forma el cuerpo del diente bajo el esmalte. Atravesada por túbulos que alojan prolongaciones odontoblásticas.' },
  root: { name: 'Raíz (dentina radicular cubierta de cemento)', text: 'El cemento recubre la raíz y ancla las fibras del ligamento periodontal (fibras de Sharpey).' },
  pulp: { name: 'Pulpa (cámara y conductos)', text: 'Tejido conectivo con vasos y nervios. La cámara pulpar se continúa con los conductos radiculares hasta el foramen apical.' },
};

export function tissueMaterial(color: string, opts: { opacity?: number; physical?: boolean; clipping?: THREE.Plane[] } = {}): THREE.Material {
  const opacity = opts.opacity ?? 1;
  const transparent = opacity < 1;
  const common = {
    color: new THREE.Color(color),
    transparent,
    opacity,
    depthWrite: !transparent,
    side: opts.clipping?.length ? THREE.DoubleSide : THREE.FrontSide,
    clippingPlanes: opts.clipping ?? null,
  };
  if (opts.physical) {
    return new THREE.MeshPhysicalMaterial({ ...common, roughness: 0.28, metalness: 0, clearcoat: 0.6, clearcoatRoughness: 0.25, sheen: 0.2 });
  }
  return new THREE.MeshStandardMaterial({ ...common, roughness: 0.45, metalness: 0 });
}
