import { parseFdi } from '../../lib/fdi';
import { SURFACE_CONDITIONS, TOOTH_STATUSES, surfaceLabel, type Surface, type ToothRecord } from '../../lib/odontogram';

const POLY: Record<'top' | 'bottom' | 'left' | 'right', string> = {
  top: '0,0 40,0 26,14 14,14',
  bottom: '0,40 40,40 26,26 14,26',
  left: '0,0 14,14 14,26 0,40',
  right: '40,0 26,14 26,26 40,40',
};

/** Posición visual de cada superficie según cuadrante (vista del operador). */
export function surfaceLayout(fdi: number): Record<'top' | 'bottom' | 'left' | 'right', Surface> {
  const { arch, side } = parseFdi(fdi);
  const mesialRight = side === 'right'; // dientes del lado derecho del paciente se ven a la izquierda; su mesial queda a la derecha
  return {
    top: arch === 'upper' ? 'V' : 'L',
    bottom: arch === 'upper' ? 'L' : 'V',
    left: mesialRight ? 'D' : 'M',
    right: mesialRight ? 'M' : 'D',
  };
}

const colorOf = (c?: string) => SURFACE_CONDITIONS.find((d) => d.id === c)?.color;

export function ToothGlyph({ fdi, record, selected, onSurface, onTooth, size = 40, readOnly }: {
  fdi: number; record: ToothRecord; selected?: boolean; size?: number; readOnly?: boolean;
  onSurface?: (s: Surface) => void; onTooth?: () => void;
}) {
  const layout = surfaceLayout(fdi);
  const status = TOOTH_STATUSES.find((s) => s.id === record.status)!;
  const blocked = record.status === 'ausente' || record.status === 'implante' || record.status === 'puente-pontico';
  const { arch } = parseFdi(fdi);
  const numberAbove = arch === 'upper';
  const label = <button type="button" disabled={readOnly} onClick={onTooth} className={`text-[11px] font-bold tabular-nums ${selected ? 'text-accent' : 'text-slate-600 dark:text-slate-300'}`} aria-label={`Seleccionar diente ${fdi}`}>{fdi}</button>;

  return (
    <div className="flex flex-col items-center gap-0.5">
      {numberAbove && label}
      <svg width={size} height={size} viewBox="-2 -2 44 44" className={`overflow-visible ${selected ? 'drop-shadow-[0_0_6px_rgba(10,132,255,0.6)]' : ''}`} role="group" aria-label={`Diente ${fdi}`}>
        {(Object.keys(POLY) as (keyof typeof POLY)[]).map((pos) => {
          const s = layout[pos];
          const cond = record.surfaces[s];
          return (
            <polygon key={pos} points={POLY[pos]} fill={colorOf(cond) ?? 'transparent'} stroke="currentColor" strokeOpacity={0.45} strokeWidth={1}
              className={`${readOnly || blocked ? '' : 'cursor-pointer hover:fill-sky-400/30'} text-slate-700 dark:text-slate-300`}
              onClick={readOnly || blocked ? undefined : () => onSurface?.(s)}>
              <title>{`${fdi} ${surfaceLabel(fdi, s)}${cond ? `: ${SURFACE_CONDITIONS.find((d) => d.id === cond)?.label}` : ''}`}</title>
            </polygon>
          );
        })}
        <rect x={14} y={14} width={12} height={12} fill={colorOf(record.surfaces.O) ?? 'transparent'} stroke="currentColor" strokeOpacity={0.45}
          className={`${readOnly || blocked ? '' : 'cursor-pointer hover:fill-sky-400/30'} text-slate-700 dark:text-slate-300`}
          onClick={readOnly || blocked ? undefined : () => onSurface?.('O')}>
          <title>{`${fdi} ${surfaceLabel(fdi, 'O')}`}</title>
        </rect>
        {/* Símbolos de estado */}
        {(record.status === 'ausente' || record.status === 'extraccion-indicada') && (
          <g stroke={status.color} strokeWidth={3} strokeLinecap="round" pointerEvents="none"><line x1={2} y1={2} x2={38} y2={38} /><line x1={38} y1={2} x2={2} y2={38} /></g>
        )}
        {record.status === 'corona' && <circle cx={20} cy={20} r={21} fill="none" stroke={status.color} strokeWidth={2.5} pointerEvents="none" />}
        {record.status === 'endodoncia' && <line x1={20} y1={numberAbove ? -2 : 42} x2={20} y2={numberAbove ? -12 : 52} stroke={status.color} strokeWidth={3} pointerEvents="none" />}
        {record.status === 'implante' && <text x={20} y={24} textAnchor="middle" fontSize={11} fontWeight={700} fill={status.color} pointerEvents="none">IMP</text>}
        {record.status === 'retenido' && <text x={20} y={25} textAnchor="middle" fontSize={14} fontWeight={700} fill={status.color} pointerEvents="none">R</text>}
        {record.status === 'erupcion' && <text x={20} y={26} textAnchor="middle" fontSize={16} fontWeight={700} fill={status.color} pointerEvents="none">{numberAbove ? '↓' : '↑'}</text>}
        {record.status === 'puente-pontico' && <line x1={-4} y1={20} x2={44} y2={20} stroke={status.color} strokeWidth={3} pointerEvents="none" />}
        {record.status === 'protesis-fija-pilar' && <rect x={-1} y={-1} width={42} height={42} fill="none" stroke={status.color} strokeWidth={2.5} pointerEvents="none" />}
        {record.note && <circle cx={38} cy={2} r={3} fill="#f59e0b" pointerEvents="none"><title>Tiene nota</title></circle>}
      </svg>
      {!numberAbove && label}
    </div>
  );
}
