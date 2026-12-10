/**
 * Sistema de numeración dental FDI (ISO 3950).
 * Dos dígitos: cuadrante + posición.
 * Permanente: cuadrantes 1–4, posiciones 1–8.
 * Temporal:   cuadrantes 5–8, posiciones 1–5.
 * Cuadrantes en sentido horario desde la perspectiva del operador:
 * 1/5 superior derecho, 2/6 superior izquierdo, 3/7 inferior izquierdo, 4/8 inferior derecho (del paciente).
 */

export type Dentition = 'permanent' | 'primary';
export type Arch = 'upper' | 'lower';
export type Side = 'right' | 'left';
export type ToothClass = 'incisor' | 'canine' | 'premolar' | 'molar';

export interface ToothId {
  fdi: number;
  quadrant: number;
  position: number;
  dentition: Dentition;
  arch: Arch;
  side: Side;
}

const PERMANENT_QUADRANTS = [1, 2, 3, 4];
const PRIMARY_QUADRANTS = [5, 6, 7, 8];

export function isValidFdi(fdi: number): boolean {
  if (!Number.isInteger(fdi)) return false;
  const q = Math.floor(fdi / 10);
  const p = fdi % 10;
  if (PERMANENT_QUADRANTS.includes(q)) return p >= 1 && p <= 8;
  if (PRIMARY_QUADRANTS.includes(q)) return p >= 1 && p <= 5;
  return false;
}

export function parseFdi(fdi: number): ToothId {
  if (!isValidFdi(fdi)) throw new Error(`Número FDI inválido: ${fdi}`);
  const quadrant = Math.floor(fdi / 10);
  const position = fdi % 10;
  const dentition: Dentition = quadrant <= 4 ? 'permanent' : 'primary';
  const qn = dentition === 'permanent' ? quadrant : quadrant - 4;
  const arch: Arch = qn <= 2 ? 'upper' : 'lower';
  const side: Side = qn === 1 || qn === 4 ? 'right' : 'left';
  return { fdi, quadrant, position, dentition, arch, side };
}

export function toothClass(fdi: number): ToothClass {
  const { position, dentition } = parseFdi(fdi);
  if (position <= 2) return 'incisor';
  if (position === 3) return 'canine';
  if (dentition === 'primary') return 'molar'; // 4 y 5 temporales son molares
  if (position <= 5) return 'premolar';
  return 'molar';
}

export function isAnterior(fdi: number): boolean {
  const c = toothClass(fdi);
  return c === 'incisor' || c === 'canine';
}

/** Lista de dientes en orden de lectura del odontograma (vista del operador). */
export function teethForDentition(dentition: Dentition): { upper: number[]; lower: number[] } {
  const n = dentition === 'permanent' ? 8 : 5;
  const [qUR, qUL, qLL, qLR] = dentition === 'permanent' ? [1, 2, 3, 4] : [5, 6, 7, 8];
  const range = (q: number, desc: boolean) => {
    const arr = Array.from({ length: n }, (_, i) => q * 10 + (i + 1));
    return desc ? arr.reverse() : arr;
  };
  return {
    upper: [...range(qUR, true), ...range(qUL, false)],
    lower: [...range(qLR, true), ...range(qLL, false)],
  };
}

export function allTeeth(dentition: Dentition): number[] {
  const { upper, lower } = teethForDentition(dentition);
  return [...upper, ...lower];
}

/** Conversión al sistema Universal (ADA). Permanentes 1–32, temporales A–T. */
export function fdiToUniversal(fdi: number): string {
  const { quadrant, position, dentition } = parseFdi(fdi);
  if (dentition === 'permanent') {
    switch (quadrant) {
      case 1: return String(9 - position);
      case 2: return String(8 + position);
      case 3: return String(25 - position);
      default: return String(24 + position);
    }
  }
  const letters = 'ABCDEFGHIJKLMNOPQRST';
  let idx: number;
  switch (quadrant) {
    case 5: idx = 5 - position; break;          // 55→A ... 51→E
    case 6: idx = 4 + position; break;          // 61→F ... 65→J
    case 7: idx = 15 - position; break;         // 75→K ... 71→O
    default: idx = 14 + position; break;        // 81→P ... 85→T
  }
  return letters[idx];
}

/** Notación de Palmer (Zsigmondy-Palmer) como texto descriptivo. */
export function fdiToPalmer(fdi: number): string {
  const { position, dentition, arch, side } = parseFdi(fdi);
  const sym = dentition === 'permanent' ? String(position) : 'ABCDE'[position - 1];
  const quad = `${arch === 'upper' ? 'sup' : 'inf'}. ${side === 'right' ? 'der' : 'izq'}.`;
  return `${sym} (${quad})`;
}

/** Diente homólogo contralateral. */
export function contralateral(fdi: number): number {
  const { quadrant, position } = parseFdi(fdi);
  const map: Record<number, number> = { 1: 2, 2: 1, 3: 4, 4: 3, 5: 6, 6: 5, 7: 8, 8: 7 };
  return map[quadrant] * 10 + position;
}

/** Diente antagonista (arcada opuesta, mismo lado y posición). */
export function antagonist(fdi: number): number {
  const { quadrant, position } = parseFdi(fdi);
  const map: Record<number, number> = { 1: 4, 4: 1, 2: 3, 3: 2, 5: 8, 8: 5, 6: 7, 7: 6 };
  return map[quadrant] * 10 + position;
}

/** Sucesor permanente de un diente temporal. */
export function permanentSuccessor(fdi: number): number {
  const { quadrant, position, dentition } = parseFdi(fdi);
  if (dentition !== 'primary') throw new Error('Solo los dientes temporales tienen sucesor');
  return (quadrant - 4) * 10 + position;
}

const POSITION_NAMES_PERM = [
  'Incisivo central', 'Incisivo lateral', 'Canino', 'Primer premolar',
  'Segundo premolar', 'Primer molar', 'Segundo molar', 'Tercer molar',
];
const POSITION_NAMES_PRIM = [
  'Incisivo central temporal', 'Incisivo lateral temporal', 'Canino temporal',
  'Primer molar temporal', 'Segundo molar temporal',
];

export function toothName(fdi: number): string {
  const { position, dentition, arch, side } = parseFdi(fdi);
  const base = dentition === 'permanent' ? POSITION_NAMES_PERM[position - 1] : POSITION_NAMES_PRIM[position - 1];
  return `${base} ${arch === 'upper' ? 'superior' : 'inferior'} ${side === 'right' ? 'derecho' : 'izquierdo'}`;
}
