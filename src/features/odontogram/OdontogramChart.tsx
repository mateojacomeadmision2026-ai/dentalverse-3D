import { teethForDentition } from '../../lib/fdi';
import { getTooth, type Odontogram, type Surface } from '../../lib/odontogram';
import { ToothGlyph } from './ToothGlyph';

export function OdontogramChart({ chart, selected, onSurface, onTooth, readOnly, size = 38 }: {
  chart: Odontogram; selected?: number | null; readOnly?: boolean; size?: number;
  onSurface?: (fdi: number, s: Surface) => void; onTooth?: (fdi: number) => void;
}) {
  const perm = teethForDentition('permanent');
  const prim = teethForDentition('primary');
  const rows: { teeth: number[]; key: string; primary?: boolean }[] = [];
  if (chart.dentition !== 'primary') rows.push({ teeth: perm.upper, key: 'pu' });
  if (chart.dentition !== 'permanent') rows.push({ teeth: prim.upper, key: 'tu', primary: true });
  if (chart.dentition !== 'permanent') rows.push({ teeth: prim.lower, key: 'tl', primary: true });
  if (chart.dentition !== 'primary') rows.push({ teeth: perm.lower, key: 'pl' });

  return (
    <div className="overflow-x-auto pb-2">
      <div className="mx-auto w-max space-y-3">
        {rows.map((row, i) => (
          <div key={row.key} className={`flex items-end justify-center ${i === Math.floor(rows.length / 2) ? 'border-t border-dashed border-slate-300 pt-3 dark:border-slate-700' : ''}`}>
            {row.teeth.map((fdi, k) => (
              <div key={fdi} className={`px-[3px] ${k === row.teeth.length / 2 ? 'ml-3 border-l border-dashed border-slate-300 pl-3 dark:border-slate-700' : ''}`}>
                <ToothGlyph fdi={fdi} size={size} record={getTooth(chart, fdi)} selected={selected === fdi} readOnly={readOnly}
                  onSurface={(s) => onSurface?.(fdi, s)} onTooth={() => onTooth?.(fdi)} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <p className="mt-2 text-center text-[11px] text-slate-500">Vista del operador: el lado derecho del paciente aparece a la izquierda.</p>
    </div>
  );
}
