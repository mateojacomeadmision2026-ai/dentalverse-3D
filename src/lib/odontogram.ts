import { allTeeth, isAnterior, isValidFdi, parseFdi, type Dentition } from './fdi';

/** Superficies codificadas. O = oclusal (posteriores) / incisal (anteriores). L = lingual / palatino. */
export type Surface = 'O' | 'M' | 'D' | 'V' | 'L';
export const SURFACES: Surface[] = ['O', 'M', 'D', 'V', 'L'];

export type SurfaceCondition =
  | 'caries'
  | 'resina'
  | 'amalgama'
  | 'ionomero'
  | 'sellante'
  | 'fractura'
  | 'caries-secundaria';

export type ToothStatus =
  | 'sano'
  | 'ausente'
  | 'extraccion-indicada'
  | 'corona'
  | 'endodoncia'
  | 'implante'
  | 'erupcion'
  | 'retenido'
  | 'protesis-fija-pilar'
  | 'puente-pontico';

export interface ConditionDef { id: SurfaceCondition; label: string; color: string; kind: 'lesion' | 'restoration'; }
export interface StatusDef { id: ToothStatus; label: string; symbol: string; color: string; }

export const SURFACE_CONDITIONS: ConditionDef[] = [
  { id: 'caries', label: 'Caries', color: '#e5484d', kind: 'lesion' },
  { id: 'caries-secundaria', label: 'Caries secundaria', color: '#b4232a', kind: 'lesion' },
  { id: 'fractura', label: 'Fractura', color: '#f97316', kind: 'lesion' },
  { id: 'resina', label: 'Resina compuesta', color: '#2f80ed', kind: 'restoration' },
  { id: 'amalgama', label: 'Amalgama', color: '#5b6472', kind: 'restoration' },
  { id: 'ionomero', label: 'Ionómero de vidrio', color: '#14b8a6', kind: 'restoration' },
  { id: 'sellante', label: 'Sellante de fosas y fisuras', color: '#22c55e', kind: 'restoration' },
];

export const TOOTH_STATUSES: StatusDef[] = [
  { id: 'sano', label: 'Sin hallazgos', symbol: '', color: 'transparent' },
  { id: 'ausente', label: 'Ausente', symbol: '✕', color: '#2f80ed' },
  { id: 'extraccion-indicada', label: 'Extracción indicada', symbol: '✕', color: '#e5484d' },
  { id: 'corona', label: 'Corona', symbol: '◯', color: '#2f80ed' },
  { id: 'endodoncia', label: 'Tratamiento endodóntico', symbol: '│', color: '#2f80ed' },
  { id: 'implante', label: 'Implante', symbol: 'IMP', color: '#7c3aed' },
  { id: 'erupcion', label: 'En erupción', symbol: '↑', color: '#16a34a' },
  { id: 'retenido', label: 'Retenido / incluido', symbol: 'R', color: '#e5484d' },
  { id: 'protesis-fija-pilar', label: 'Pilar de prótesis fija', symbol: '▭', color: '#2f80ed' },
  { id: 'puente-pontico', label: 'Póntico', symbol: '—', color: '#2f80ed' },
];

export interface ToothRecord {
  status: ToothStatus;
  surfaces: Partial<Record<Surface, SurfaceCondition>>;
  note?: string;
}

export interface HistoryEntry {
  id: string;
  at: string; // ISO
  fdi: number;
  description: string;
}

export interface Odontogram {
  version: 1;
  patient: string;
  dentition: Dentition | 'mixed';
  createdAt: string;
  updatedAt: string;
  teeth: Record<string, ToothRecord>;
  history: HistoryEntry[];
}

export const ODONTOGRAM_VERSION = 1 as const;

export function surfaceLabel(fdi: number, s: Surface): string {
  const { arch } = parseFdi(fdi);
  switch (s) {
    case 'O': return isAnterior(fdi) ? 'Incisal' : 'Oclusal';
    case 'M': return 'Mesial';
    case 'D': return 'Distal';
    case 'V': return 'Vestibular';
    case 'L': return arch === 'upper' ? 'Palatina' : 'Lingual';
  }
}

export function surfaceCode(fdi: number, s: Surface): string {
  if (s === 'O') return isAnterior(fdi) ? 'I' : 'O';
  if (s === 'L') return parseFdi(fdi).arch === 'upper' ? 'P' : 'L';
  return s;
}

export function emptyTooth(): ToothRecord {
  return { status: 'sano', surfaces: {} };
}

let counter = 0;
function uid(): string {
  counter = (counter + 1) % 1e6;
  return `${Date.now().toString(36)}-${counter.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createOdontogram(patient: string, dentition: Dentition | 'mixed' = 'permanent', now = new Date()): Odontogram {
  return {
    version: ODONTOGRAM_VERSION,
    patient,
    dentition,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    teeth: {},
    history: [],
  };
}

export function getTooth(o: Odontogram, fdi: number): ToothRecord {
  return o.teeth[String(fdi)] ?? emptyTooth();
}

function commit(o: Odontogram, fdi: number, rec: ToothRecord, description: string, now: Date): Odontogram {
  const teeth = { ...o.teeth };
  const isEmpty = rec.status === 'sano' && Object.keys(rec.surfaces).length === 0 && !rec.note;
  if (isEmpty) delete teeth[String(fdi)];
  else teeth[String(fdi)] = rec;
  return {
    ...o,
    teeth,
    updatedAt: now.toISOString(),
    history: [{ id: uid(), at: now.toISOString(), fdi, description }, ...o.history].slice(0, 500),
  };
}

function assertTooth(fdi: number) {
  if (!isValidFdi(fdi)) throw new Error(`Número FDI inválido: ${fdi}`);
}

export function conditionLabel(c: SurfaceCondition): string {
  return SURFACE_CONDITIONS.find((d) => d.id === c)?.label ?? c;
}
export function statusLabel(s: ToothStatus): string {
  return TOOTH_STATUSES.find((d) => d.id === s)?.label ?? s;
}

/** Registra (o elimina con null) una condición en una superficie. Inmutable. */
export function setSurface(o: Odontogram, fdi: number, surface: Surface, condition: SurfaceCondition | null, now = new Date()): Odontogram {
  assertTooth(fdi);
  if (!SURFACES.includes(surface)) throw new Error(`Superficie inválida: ${surface}`);
  const prev = getTooth(o, fdi);
  if (prev.status === 'ausente' || prev.status === 'implante' || prev.status === 'puente-pontico') {
    throw new Error('No se pueden registrar superficies en un diente ausente, implante o póntico');
  }
  const current = prev.surfaces[surface] ?? null;
  if (current === condition) return o;
  const surfaces = { ...prev.surfaces };
  if (condition === null) delete surfaces[surface];
  else surfaces[surface] = condition;
  const code = surfaceCode(fdi, surface);
  const description = condition === null
    ? `Superficie ${code}: se eliminó ${conditionLabel(current!)}`
    : `Superficie ${code}: ${conditionLabel(condition)}${current ? ` (antes: ${conditionLabel(current)})` : ''}`;
  return commit(o, fdi, { ...prev, surfaces }, description, now);
}

/** Cambia el estado general del diente. Ausente/implante/póntico eliminan registros de superficie. */
export function setStatus(o: Odontogram, fdi: number, status: ToothStatus, now = new Date()): Odontogram {
  assertTooth(fdi);
  const prev = getTooth(o, fdi);
  if (prev.status === status) return o;
  const clears = status === 'ausente' || status === 'implante' || status === 'puente-pontico';
  const rec: ToothRecord = { ...prev, status, surfaces: clears ? {} : prev.surfaces };
  return commit(o, fdi, rec, `Estado: ${statusLabel(status)} (antes: ${statusLabel(prev.status)})`, now);
}

export function setNote(o: Odontogram, fdi: number, note: string, now = new Date()): Odontogram {
  assertTooth(fdi);
  const prev = getTooth(o, fdi);
  const clean = note.trim();
  if ((prev.note ?? '') === clean) return o;
  const rec: ToothRecord = { ...prev };
  if (clean) rec.note = clean; else delete rec.note;
  return commit(o, fdi, rec, clean ? `Nota: ${clean.slice(0, 60)}` : 'Nota eliminada', now);
}

export function clearTooth(o: Odontogram, fdi: number, now = new Date()): Odontogram {
  assertTooth(fdi);
  if (!o.teeth[String(fdi)]) return o;
  return commit(o, fdi, emptyTooth(), 'Registro del diente restablecido', now);
}

export interface OdontogramSummary {
  caries: number;
  restorations: number;
  missing: number;
  /** Índice CPO-D (permanentes) aproximado: cariados + perdidos + obturados. */
  cpod: { c: number; p: number; o: number; total: number };
  /** Índice ceo-d (temporales). */
  ceod: { c: number; e: number; o: number; total: number };
}

export function summarize(o: Odontogram): OdontogramSummary {
  let caries = 0, restorations = 0, missing = 0;
  const cpod = { c: 0, p: 0, o: 0, total: 0 };
  const ceod = { c: 0, e: 0, o: 0, total: 0 };
  for (const [key, rec] of Object.entries(o.teeth)) {
    const fdi = Number(key);
    const { dentition } = parseFdi(fdi);
    const conds = Object.values(rec.surfaces);
    const hasCaries = conds.some((c) => c === 'caries' || c === 'caries-secundaria');
    const hasResto = conds.some((c) => c && SURFACE_CONDITIONS.find((d) => d.id === c)?.kind === 'restoration' && c !== 'sellante') || rec.status === 'corona';
    caries += conds.filter((c) => c === 'caries' || c === 'caries-secundaria').length;
    restorations += conds.filter((c) => c && SURFACE_CONDITIONS.find((d) => d.id === c)?.kind === 'restoration').length;
    const isMissing = rec.status === 'ausente' || rec.status === 'implante' || rec.status === 'puente-pontico';
    if (isMissing) missing++;
    const idx = dentition === 'permanent' ? cpod : null;
    if (idx) {
      if (hasCaries || rec.status === 'extraccion-indicada') idx.c++;
      else if (isMissing) idx.p++;
      else if (hasResto) idx.o++;
    } else {
      if (rec.status === 'extraccion-indicada') ceod.e++;
      else if (hasCaries) ceod.c++;
      else if (hasResto) ceod.o++;
    }
  }
  cpod.total = cpod.c + cpod.p + cpod.o;
  ceod.total = ceod.c + ceod.e + ceod.o;
  return { caries, restorations, missing, cpod, ceod };
}

export function exportOdontogram(o: Odontogram): string {
  return JSON.stringify(o, null, 2);
}

export class OdontogramImportError extends Error {}

/** Valida y normaliza un JSON importado. Lanza OdontogramImportError si es inválido. */
export function importOdontogram(json: string): Odontogram {
  let data: unknown;
  try { data = JSON.parse(json); } catch { throw new OdontogramImportError('El archivo no contiene JSON válido'); }
  if (!data || typeof data !== 'object') throw new OdontogramImportError('Estructura inválida');
  const d = data as Record<string, unknown>;
  if (d.version !== ODONTOGRAM_VERSION) throw new OdontogramImportError('Versión de odontograma no compatible');
  if (typeof d.patient !== 'string') throw new OdontogramImportError('Falta el nombre del paciente ficticio');
  if (!['permanent', 'primary', 'mixed'].includes(d.dentition as string)) throw new OdontogramImportError('Dentición inválida');
  if (!d.teeth || typeof d.teeth !== 'object') throw new OdontogramImportError('Faltan los registros dentales');
  const statusIds = new Set(TOOTH_STATUSES.map((s) => s.id));
  const condIds = new Set(SURFACE_CONDITIONS.map((s) => s.id));
  const teeth: Record<string, ToothRecord> = {};
  for (const [k, v] of Object.entries(d.teeth as Record<string, unknown>)) {
    const fdi = Number(k);
    if (!isValidFdi(fdi)) throw new OdontogramImportError(`Diente inválido: ${k}`);
    const r = v as Record<string, unknown>;
    if (!r || !statusIds.has(r.status as ToothStatus)) throw new OdontogramImportError(`Estado inválido en ${k}`);
    const surfaces: ToothRecord['surfaces'] = {};
    for (const [s, c] of Object.entries((r.surfaces ?? {}) as Record<string, unknown>)) {
      if (!SURFACES.includes(s as Surface)) throw new OdontogramImportError(`Superficie inválida en ${k}: ${s}`);
      if (!condIds.has(c as SurfaceCondition)) throw new OdontogramImportError(`Condición inválida en ${k}${s}`);
      surfaces[s as Surface] = c as SurfaceCondition;
    }
    const rec: ToothRecord = { status: r.status as ToothStatus, surfaces };
    if (typeof r.note === 'string' && r.note) rec.note = r.note;
    teeth[k] = rec;
  }
  const history = Array.isArray(d.history)
    ? (d.history as HistoryEntry[]).filter((h) => h && typeof h.description === 'string' && isValidFdi(h.fdi)).slice(0, 500)
    : [];
  const now = new Date().toISOString();
  return {
    version: ODONTOGRAM_VERSION,
    patient: d.patient as string,
    dentition: d.dentition as Odontogram['dentition'],
    createdAt: typeof d.createdAt === 'string' ? d.createdAt : now,
    updatedAt: typeof d.updatedAt === 'string' ? d.updatedAt : now,
    teeth,
    history,
  };
}

export function teethInChart(o: Odontogram): number[] {
  if (o.dentition === 'mixed') return [...allTeeth('permanent'), ...allTeeth('primary')];
  return allTeeth(o.dentition);
}
