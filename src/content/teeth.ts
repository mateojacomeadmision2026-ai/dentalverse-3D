import { parseFdi, toothClass, type ToothClass } from '../lib/fdi';

/**
 * Datos morfológicos medios (mm). Fuente principal: Nelson SJ. Wheeler's Dental Anatomy,
 * Physiology and Occlusion (11.ª ed.). Valores aproximados con fines educativos; existe
 * variabilidad poblacional e individual considerable.
 */
export interface CuspSpec { x: number; z: number; h: number; s: number; name?: string }
export interface RootSpec {
  name: string;
  /** Posición en el plano cervical (fracción del ancho/espesor cervical). x+ = distal, z+ = vestibular. */
  x: number; z: number;
  length: number;
  /** Radios en el cuello radicular (mm). */
  rx: number; rz: number;
  /** Divergencia (mm de desplazamiento en el ápice). */
  spreadX: number; spreadZ: number;
  /** Curvatura distal apical (mm). */
  curve: number;
}

export interface ToothMorphology {
  key: string;
  form: ToothClass;
  crownHeight: number;
  md: number; bl: number;
  cervMd: number; cervBl: number;
  /** 0 = borde incisal; 1 = cúspide puntiaguda; usado por el generador. */
  incisalEdge: number;
  cusps: CuspSpec[];
  roots: RootSpec[];
  canals: string;
  eruption: string;
  variations: string[];
  notes: string[];
}

const r = (name: string, x: number, z: number, length: number, rx: number, rz: number, spreadX = 0, spreadZ = 0, curve = 0.6): RootSpec =>
  ({ name, x, z, length, rx, rz, spreadX, spreadZ, curve });

// Cúspides en coordenadas normalizadas de la cara oclusal: x+ distal, z+ vestibular.
const C = (x: number, z: number, h: number, s = 0.32, name?: string): CuspSpec => ({ x, z, h, s, name });

const PERMANENT_UPPER: ToothMorphology[] = [
  {
    key: 'U1', form: 'incisor', crownHeight: 10.5, md: 8.5, bl: 7.0, cervMd: 7.0, cervBl: 6.0, incisalEdge: 0,
    cusps: [], roots: [r('Única', 0, 0, 13, 3.3, 3.0, 0, 0, 0.4)],
    canals: 'Un conducto en prácticamente todos los casos.',
    eruption: '7–8 años',
    variations: ['Incisivos en pala (frecuente en poblaciones asiáticas y amerindias)', 'Cúspide en garra (talón)', 'Dilaceración radicular tras trauma de la dentición temporal'],
    notes: ['Diente más ancho mesiodistalmente del grupo anterior.', 'Ángulo mesioincisal casi recto; distoincisal más redondeado.', 'Cíngulo centrado o ligeramente distal; fosa lingual delimitada por rebordes marginales.'],
  },
  {
    key: 'U2', form: 'incisor', crownHeight: 9.0, md: 6.5, bl: 6.0, cervMd: 5.0, cervBl: 5.0, incisalEdge: 0.15,
    cusps: [], roots: [r('Única', 0, 0, 13, 2.5, 2.6, 0, 0, 0.9)],
    canals: 'Un conducto; curvatura apical distal o palatina frecuente.',
    eruption: '8–9 años',
    variations: ['Incisivo lateral conoide (microdoncia)', 'Agenesia (uno de los dientes que más falta tras terceros molares)', 'Dens invaginatus', 'Surco palatogingival'],
    notes: ['El diente anterior superior con mayor variabilidad morfológica.', 'Ángulos incisales más redondeados que el central.'],
  },
  {
    key: 'U3', form: 'canine', crownHeight: 10.0, md: 7.5, bl: 8.0, cervMd: 5.5, cervBl: 7.0, incisalEdge: 1,
    cusps: [], roots: [r('Única', 0, 0, 17, 2.8, 3.6, 0, 0, 0.8)],
    canals: 'Un conducto amplio en sentido vestibulolingual.',
    eruption: '11–12 años',
    variations: ['Inclusión palatina (frecuente; requiere evaluación radiográfica)', 'Transposición con el primer premolar'],
    notes: ['Raíz más larga de la dentición humana.', 'Vertiente mesial de la cúspide más corta que la distal.', 'Eminencia canina: relieve óseo vestibular.'],
  },
  {
    key: 'U4', form: 'premolar', crownHeight: 8.5, md: 7.0, bl: 9.0, cervMd: 5.0, cervBl: 8.0, incisalEdge: 1,
    cusps: [C(0, 0.45, 1.6, 0.42, 'Vestibular'), C(0, -0.45, 1.1, 0.42, 'Palatina')],
    roots: [r('Vestibular', 0, 0.42, 14, 1.9, 1.9, 0, 1.4, 0.5), r('Palatina', 0, -0.42, 13, 1.9, 1.9, 0, -1.4, 0.3)],
    canals: 'Dos conductos en la gran mayoría (vestibular y palatino); tres raíces en un porcentaje bajo.',
    eruption: '10–11 años',
    variations: ['Tres raíces (dos vestibulares y una palatina) en una minoría', 'Raíz única con dos conductos'],
    notes: ['Cúspide vestibular ~1 mm más alta que la palatina.', 'Depresión mesial de la corona que continúa en la raíz.', 'Bifurcación radicular en el tercio medio o apical.'],
  },
  {
    key: 'U5', form: 'premolar', crownHeight: 8.5, md: 7.0, bl: 9.0, cervMd: 5.0, cervBl: 8.0, incisalEdge: 1,
    cusps: [C(0, 0.45, 1.3, 0.44, 'Vestibular'), C(0, -0.45, 1.25, 0.44, 'Palatina')],
    roots: [r('Única', 0, 0, 14, 2.3, 3.7, 0, 0, 0.6)],
    canals: 'Uno o dos conductos con frecuencia similar según las series; pueden confluir apicalmente.',
    eruption: '10–12 años',
    variations: ['Dos conductos con un único foramen', 'Dos raíces (poco frecuente)'],
    notes: ['Cúspides vestibular y palatina de altura similar.', 'Surco central más corto y con más surcos suplementarios que el primer premolar.'],
  },
  {
    key: 'U6', form: 'molar', crownHeight: 7.5, md: 10.0, bl: 11.0, cervMd: 8.0, cervBl: 10.0, incisalEdge: 1,
    cusps: [C(-0.42, 0.42, 1.5, 0.36, 'Mesiovestibular'), C(0.42, 0.42, 1.3, 0.34, 'Distovestibular'), C(-0.38, -0.42, 1.7, 0.42, 'Mesiopalatina'), C(0.45, -0.45, 0.9, 0.3, 'Distopalatina')],
    roots: [r('Mesiovestibular', -0.4, 0.42, 12, 1.9, 2.6, -1.0, 1.0, 1.0), r('Distovestibular', 0.42, 0.42, 11.5, 1.7, 1.8, 1.2, 1.0, 0.4), r('Palatina', 0, -0.45, 13, 2.3, 2.3, 0, -3.2, 0.1)],
    canals: 'Tres raíces; con frecuencia cuatro conductos por un segundo conducto mesiovestibular (MB2), cuya detección aumenta con magnificación y CBCT.',
    eruption: '6–7 años',
    variations: ['Tubérculo de Carabelli en la cara palatina de la cúspide mesiopalatina', 'Fusión de raíces vestibulares', 'MB2'],
    notes: ['Cúspide mesiopalatina: la mayor y principal cúspide de soporte.', 'Puente de esmalte (cresta oblicua) entre cúspides mesiopalatina y distovestibular.', 'Raíz palatina, la más larga, diverge hacia palatino.'],
  },
  {
    key: 'U7', form: 'molar', crownHeight: 7.0, md: 9.0, bl: 11.0, cervMd: 7.0, cervBl: 10.0, incisalEdge: 1,
    cusps: [C(-0.42, 0.42, 1.4, 0.36), C(0.4, 0.4, 1.0, 0.3), C(-0.35, -0.42, 1.6, 0.45), C(0.45, -0.45, 0.55, 0.26)],
    roots: [r('Mesiovestibular', -0.38, 0.42, 11, 1.8, 2.3, -0.5, 0.5, 1.2), r('Distovestibular', 0.38, 0.42, 10.5, 1.6, 1.7, 0.5, 0.5, 0.8), r('Palatina', 0, -0.42, 12, 2.2, 2.2, 0, -2.0, 0.2)],
    canals: 'Generalmente tres a cuatro conductos; raíces más próximas entre sí que en el primer molar.',
    eruption: '12–13 años',
    variations: ['Fusión radicular', 'Cúspide distopalatina reducida o ausente (forma romboidal o triangular)'],
    notes: ['Corona más pequeña y raíces menos divergentes que el primer molar.'],
  },
  {
    key: 'U8', form: 'molar', crownHeight: 6.5, md: 8.5, bl: 10.0, cervMd: 6.5, cervBl: 9.5, incisalEdge: 1,
    cusps: [C(-0.4, 0.4, 1.2, 0.38), C(0.35, 0.35, 0.8, 0.3), C(-0.2, -0.42, 1.3, 0.45)],
    roots: [r('Fusionadas', 0, 0, 11, 3.2, 4.0, 0, 0, 1.6)],
    canals: 'Muy variable; frecuente fusión radicular.',
    eruption: '17–21 años',
    variations: ['Agenesia', 'Inclusión', 'Microdoncia', 'Raíces fusionadas o supernumerarias'],
    notes: ['El diente con mayor variabilidad de la dentición permanente.'],
  },
];

const PERMANENT_LOWER: ToothMorphology[] = [
  {
    key: 'L1', form: 'incisor', crownHeight: 9.0, md: 5.0, bl: 6.0, cervMd: 3.5, cervBl: 5.3, incisalEdge: 0,
    cusps: [], roots: [r('Única', 0, 0, 12.5, 1.7, 2.9, 0, 0, 0.3)],
    canals: 'Un conducto en la mayoría; dos conductos (vestibular y lingual) en una proporción relevante.',
    eruption: '6–7 años',
    variations: ['Dos conductos', 'Raíz aplanada mesiodistalmente con surcos proximales'],
    notes: ['El diente más pequeño de la dentición permanente.', 'Corona simétrica; ángulos incisales casi rectos.'],
  },
  {
    key: 'L2', form: 'incisor', crownHeight: 9.5, md: 5.5, bl: 6.5, cervMd: 4.0, cervBl: 5.8, incisalEdge: 0.05,
    cusps: [], roots: [r('Única', 0, 0, 14, 1.9, 3.0, 0, 0, 0.5)],
    canals: 'Un conducto; dos conductos con frecuencia comparable a la del central.',
    eruption: '7–8 años',
    variations: ['Dos conductos'],
    notes: ['Ligeramente mayor que el central; borde incisal con leve inclinación distolingual.'],
  },
  {
    key: 'L3', form: 'canine', crownHeight: 11.0, md: 7.0, bl: 7.5, cervMd: 5.5, cervBl: 7.0, incisalEdge: 0.8,
    cusps: [], roots: [r('Única', 0, 0, 16, 2.6, 3.4, 0, 0, 0.6)],
    canals: 'Un conducto; ocasionalmente dos.',
    eruption: '9–10 años',
    variations: ['Raíz bífida (vestibular y lingual) en un pequeño porcentaje'],
    notes: ['Corona más larga que la del canino superior; cúspide menos desarrollada.'],
  },
  {
    key: 'L4', form: 'premolar', crownHeight: 8.5, md: 7.0, bl: 7.5, cervMd: 5.0, cervBl: 6.5, incisalEdge: 1,
    cusps: [C(0, 0.35, 1.9, 0.48, 'Vestibular'), C(0, -0.5, 0.5, 0.28, 'Lingual')],
    roots: [r('Única', 0, 0, 14, 2.3, 3.0, 0, 0, 0.5)],
    canals: 'Generalmente un conducto; división en dos conductos en una minoría significativa, a menudo en el tercio medio.',
    eruption: '10–12 años',
    variations: ['Dos conductos', 'Raíz bífida'],
    notes: ['Cúspide lingual muy reducida, casi no funcional (aspecto caniniforme).', 'Cresta transversal que une ambas cúspides.'],
  },
  {
    key: 'L5', form: 'premolar', crownHeight: 8.0, md: 7.0, bl: 8.0, cervMd: 5.0, cervBl: 7.0, incisalEdge: 1,
    cusps: [C(0, 0.4, 1.4, 0.44, 'Vestibular'), C(-0.38, -0.45, 1.0, 0.3, 'Mesiolingual'), C(0.38, -0.45, 0.8, 0.28, 'Distolingual')],
    roots: [r('Única', 0, 0, 14.5, 2.4, 3.2, 0, 0, 0.5)],
    canals: 'Un conducto en la gran mayoría.',
    eruption: '11–12 años',
    variations: ['Forma bicuspídea (dos cúspides) o tricuspídea (tres cúspides, más frecuente)'],
    notes: ['Patrón de surcos en Y en la forma tricuspídea.'],
  },
  {
    key: 'L6', form: 'molar', crownHeight: 7.5, md: 11.0, bl: 10.5, cervMd: 9.0, cervBl: 9.0, incisalEdge: 1,
    cusps: [C(-0.5, 0.4, 1.1, 0.3, 'Mesiovestibular'), C(0.05, 0.45, 1.0, 0.3, 'Distovestibular'), C(0.6, 0.3, 0.7, 0.24, 'Distal'), C(-0.45, -0.42, 1.5, 0.34, 'Mesiolingual'), C(0.35, -0.42, 1.4, 0.32, 'Distolingual')],
    roots: [r('Mesial', -0.5, 0, 14, 1.9, 4.0, -0.6, 0, 1.6), r('Distal', 0.5, 0, 13, 1.9, 3.7, 0.7, 0, 0.5)],
    canals: 'Habitualmente tres (mesiovestibular, mesiolingual y distal); dos conductos distales en una proporción importante; conducto mesial medio ocasional.',
    eruption: '6–7 años',
    variations: ['Radix entomolaris (raíz distolingual adicional)', 'Conducto mesial medio', 'Dos conductos distales'],
    notes: ['Cinco cúspides: tres vestibulares y dos linguales.', 'Las cúspides linguales son más altas y puntiagudas.', 'Raíz mesial curva hacia distal.'],
  },
  {
    key: 'L7', form: 'molar', crownHeight: 7.0, md: 10.5, bl: 10.0, cervMd: 8.0, cervBl: 9.0, incisalEdge: 1,
    cusps: [C(-0.45, 0.42, 1.1, 0.34), C(0.45, 0.42, 1.0, 0.34), C(-0.45, -0.42, 1.4, 0.34), C(0.45, -0.42, 1.3, 0.34)],
    roots: [r('Mesial', -0.42, 0, 13, 1.8, 3.7, -0.2, 0, 1.4), r('Distal', 0.42, 0, 12, 1.8, 3.5, 0.25, 0, 0.9)],
    canals: 'Generalmente tres conductos; la configuración en C es más frecuente en algunas poblaciones (p. ej., del este asiático).',
    eruption: '11–13 años',
    variations: ['Conducto en forma de C', 'Fusión radicular'],
    notes: ['Cuatro cúspides con surcos en cruz (patrón +).'],
  },
  {
    key: 'L8', form: 'molar', crownHeight: 7.0, md: 10.0, bl: 9.5, cervMd: 7.5, cervBl: 9.0, incisalEdge: 1,
    cusps: [C(-0.45, 0.4, 1.0, 0.35), C(0.4, 0.4, 0.8, 0.33), C(-0.45, -0.4, 1.2, 0.35), C(0.4, -0.4, 1.0, 0.33)],
    roots: [r('Fusionadas', 0, 0, 11, 3.8, 3.7, 0, 0, 1.8)],
    canals: 'Muy variable.',
    eruption: '17–21 años',
    variations: ['Inclusión (clasificaciones de Pell-Gregory y Winter)', 'Agenesia', 'Raíces fusionadas y curvas'],
    notes: ['Relación frecuente con el conducto alveolar inferior; requiere valoración radiográfica antes de cualquier tratamiento.'],
  },
];

const PRIMARY_UPPER: ToothMorphology[] = [
  { key: 'pU1', form: 'incisor', crownHeight: 6.0, md: 6.5, bl: 5.0, cervMd: 4.5, cervBl: 4.0, incisalEdge: 0, cusps: [], roots: [r('Única', 0, 0, 10, 2.2, 2.0, 0, 0, 0.6)], canals: 'Un conducto.', eruption: '8–12 meses', variations: ['Diente natal o neonatal (raro)'], notes: ['Corona más ancha que alta, a diferencia del permanente.'] },
  { key: 'pU2', form: 'incisor', crownHeight: 5.6, md: 5.1, bl: 4.0, cervMd: 3.7, cervBl: 3.7, incisalEdge: 0.15, cusps: [], roots: [r('Única', 0, 0, 11.4, 1.7, 1.8, 0, 0, 0.6)], canals: 'Un conducto.', eruption: '9–13 meses', variations: [], notes: ['Ángulos incisales más redondeados que el central.'] },
  { key: 'pU3', form: 'canine', crownHeight: 6.5, md: 7.0, bl: 7.0, cervMd: 5.1, cervBl: 5.5, incisalEdge: 1, cusps: [], roots: [r('Única', 0, 0, 13.5, 2.3, 2.6, 0, 0, 0.6)], canals: 'Un conducto.', eruption: '16–22 meses', variations: [], notes: ['Vertiente mesial más larga que la distal (al contrario que el permanente).'] },
  { key: 'pU4', form: 'molar', crownHeight: 5.1, md: 7.3, bl: 8.5, cervMd: 5.2, cervBl: 6.9, incisalEdge: 1, cusps: [C(-0.35, 0.4, 1.1, 0.4), C(0.4, 0.4, 0.7, 0.3), C(-0.2, -0.4, 1.2, 0.45)], roots: [r('Mesiovestibular', -0.4, 0.4, 10, 1.4, 1.6, -1.6, 1.4, 0.3), r('Distovestibular', 0.4, 0.4, 9, 1.3, 1.4, 1.6, 1.4, 0.2), r('Palatina', 0, -0.42, 10, 1.6, 1.6, 0, -3, 0)], canals: 'Tres conductos.', eruption: '13–19 meses', variations: [], notes: ['Tubérculo vestibular cervical prominente en mesial.', 'Raíces finas y muy divergentes que alojan el germen del premolar.'] },
  { key: 'pU5', form: 'molar', crownHeight: 5.7, md: 8.2, bl: 10.0, cervMd: 6.4, cervBl: 8.3, incisalEdge: 1, cusps: [C(-0.42, 0.42, 1.2, 0.36), C(0.42, 0.42, 1.0, 0.34), C(-0.38, -0.42, 1.4, 0.42), C(0.45, -0.45, 0.8, 0.3)], roots: [r('Mesiovestibular', -0.4, 0.42, 11.7, 1.5, 1.8, -1.8, 1.4, 0.3), r('Distovestibular', 0.4, 0.42, 10.5, 1.4, 1.5, 1.8, 1.4, 0.2), r('Palatina', 0, -0.42, 12, 1.8, 1.8, 0, -3.2, 0)], canals: 'Tres o cuatro conductos.', eruption: '25–33 meses', variations: ['Tubérculo de Carabelli'], notes: ['Se asemeja al primer molar permanente superior.'] },
];

const PRIMARY_LOWER: ToothMorphology[] = [
  { key: 'pL1', form: 'incisor', crownHeight: 5.0, md: 4.2, bl: 4.0, cervMd: 3.0, cervBl: 3.5, incisalEdge: 0, cusps: [], roots: [r('Única', 0, 0, 9, 1.4, 1.8, 0, 0, 0.5)], canals: 'Un conducto.', eruption: '6–10 meses', variations: [], notes: ['Suele ser el primer diente en erupcionar.'] },
  { key: 'pL2', form: 'incisor', crownHeight: 5.2, md: 4.1, bl: 4.0, cervMd: 3.0, cervBl: 3.5, incisalEdge: 0.05, cusps: [], roots: [r('Única', 0, 0, 10, 1.4, 1.8, 0, 0, 0.6)], canals: 'Un conducto.', eruption: '10–16 meses', variations: [], notes: [] },
  { key: 'pL3', form: 'canine', crownHeight: 6.0, md: 5.0, bl: 4.8, cervMd: 3.7, cervBl: 4.0, incisalEdge: 0.9, cusps: [], roots: [r('Única', 0, 0, 11.5, 1.8, 2.0, 0, 0, 0.5)], canals: 'Un conducto.', eruption: '17–23 meses', variations: [], notes: [] },
  { key: 'pL4', form: 'molar', crownHeight: 6.0, md: 7.7, bl: 7.0, cervMd: 6.5, cervBl: 5.3, incisalEdge: 1, cusps: [C(-0.45, 0.35, 1.2, 0.38), C(0.4, 0.35, 0.8, 0.32), C(-0.4, -0.4, 1.4, 0.32), C(0.4, -0.4, 0.9, 0.3)], roots: [r('Mesial', -0.45, 0, 9.8, 1.4, 2.6, -1.6, 0, 0.2), r('Distal', 0.45, 0, 8.8, 1.3, 2.4, 1.6, 0, 0.1)], canals: 'Tres conductos habitualmente.', eruption: '14–18 meses', variations: [], notes: ['Morfología atípica, distinta de cualquier diente permanente.', 'Reborde marginal mesial muy desarrollado.'] },
  { key: 'pL5', form: 'molar', crownHeight: 5.5, md: 9.9, bl: 8.7, cervMd: 7.7, cervBl: 7.0, incisalEdge: 1, cusps: [C(-0.5, 0.4, 1.0, 0.3), C(0.05, 0.45, 1.0, 0.3), C(0.55, 0.35, 0.9, 0.27), C(-0.42, -0.42, 1.3, 0.34), C(0.35, -0.42, 1.25, 0.32)], roots: [r('Mesial', -0.45, 0, 11.3, 1.5, 2.8, -1.8, 0, 0.2), r('Distal', 0.45, 0, 10.5, 1.4, 2.6, 1.8, 0, 0.1)], canals: 'Tres o cuatro conductos.', eruption: '23–31 meses', variations: [], notes: ['Se asemeja al primer molar permanente inferior, con tres cúspides vestibulares de tamaño similar.'] },
];

export function morphologyFor(fdi: number): ToothMorphology {
  const { dentition, arch, position } = parseFdi(fdi);
  const table = dentition === 'permanent'
    ? (arch === 'upper' ? PERMANENT_UPPER : PERMANENT_LOWER)
    : (arch === 'upper' ? PRIMARY_UPPER : PRIMARY_LOWER);
  const m = table[position - 1];
  if (!m || m.form !== toothClass(fdi)) throw new Error(`Morfología no disponible para ${fdi}`);
  return m;
}

export const ALL_MORPHOLOGIES = [...PERMANENT_UPPER, ...PERMANENT_LOWER, ...PRIMARY_UPPER, ...PRIMARY_LOWER];

export const CLASS_INFO: Record<ToothClass, { title: string; basic: string; intermediate: string; advanced: string }> = {
  incisor: {
    title: 'Incisivos',
    basic: 'Los incisivos son los dientes del frente. Tienen un borde fino que sirve para cortar los alimentos, como una tijera.',
    intermediate: 'Corona con forma de pala, borde incisal, cíngulo en la cara lingual/palatina y generalmente una sola raíz. Los recién erupcionados muestran mamelones (tres lóbulos vestibulares) que se desgastan con la función.',
    advanced: 'Se desarrollan a partir de cuatro lóbulos (tres vestibulares y uno lingual, el cíngulo). Cuidado clínico con la cámara pulpar amplia en pacientes jóvenes, los cuernos pulpares y la posible presencia de dos conductos en incisivos inferiores.',
  },
  canine: {
    title: 'Caninos',
    basic: 'Los caninos tienen una punta (cúspide) y sirven para desgarrar. Son los dientes más largos de la boca.',
    intermediate: 'Corona con una cúspide y dos vertientes, cresta vestibular marcada y una raíz única muy larga. Son clave en la guía canina durante los movimientos laterales mandibulares.',
    advanced: 'Su raíz larga y la eminencia canina le dan gran soporte. El canino superior es el diente que con más frecuencia queda incluido después de los terceros molares, generalmente en posición palatina.',
  },
  premolar: {
    title: 'Premolares',
    basic: 'Los premolares están entre los caninos y los molares. Ayudan a triturar los alimentos.',
    intermediate: 'Suelen tener dos cúspides (vestibular y lingual/palatina). El primer premolar superior suele tener dos raíces; los inferiores, una.',
    advanced: 'Desarrollo a partir de cuatro lóbulos (tres vestibulares y uno lingual) en la forma bicuspídea. Morfología radicular y de conductos variable: valorar siempre posibles conductos adicionales antes de cualquier procedimiento endodóntico.',
  },
  molar: {
    title: 'Molares',
    basic: 'Los molares son los dientes grandes del fondo de la boca. Muelen los alimentos.',
    intermediate: 'Corona con 3–5 cúspides y varias raíces: los superiores suelen tener tres (dos vestibulares y una palatina) y los inferiores dos (mesial y distal).',
    advanced: 'La zona de furca, la divergencia radicular y la configuración de conductos (MB2, conducto en C, radix entomolaris) tienen implicaciones periodontales, endodónticas y quirúrgicas.',
  },
};
