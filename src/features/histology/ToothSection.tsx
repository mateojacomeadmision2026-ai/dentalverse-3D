import type { HistoId } from '../../content/histology';

const ROOT = 'M105,170 C100,260 125,380 150,420 C175,380 200,260 195,170';
const CROWN = 'M105,170 C90,130 85,80 100,50 C115,25 135,35 150,40 C165,35 185,25 200,50 C215,80 210,130 195,170 Z';
const CROWN_DENTIN = 'M113,178 C104,136 103,96 114,72 C127,55 140,62 150,66 C160,62 173,55 186,72 C197,96 196,136 187,178 Z';
const PULP = 'M135,95 C130,110 128,150 132,190 C136,260 145,360 150,410 C155,360 164,260 168,190 C172,150 170,110 165,95 C158,105 142,105 135,95 Z';

/** Corte longitudinal esquemático (SVG) de un diente unirradicular en su alveolo. */
export function ToothSection({ selected, onSelect, highlight }: { selected: HistoId | null; onSelect: (id: HistoId) => void; highlight?: boolean }) {
  const cls = (id: HistoId) => `cursor-pointer transition-opacity hover:opacity-80 ${selected === id && highlight !== false ? 'dv-sel' : ''}`;
  const a = (id: HistoId, name: string) => ({ onClick: () => onSelect(id), className: cls(id), role: 'button', tabIndex: 0, 'aria-label': name, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(id); } } });
  const tubules = Array.from({ length: 14 }, (_, i) => {
    const x = 118 + i * 5;
    if (x > 132 && x < 168) return null;
    return <path key={i} d={`M${x},${80 + Math.abs(150 - x) * 0.25} C${x - 3},120 ${x + 3},140 ${x},${170}`} />;
  });
  return (
    <svg viewBox="0 0 300 460" className="mx-auto h-full max-h-[560px] w-full" role="group" aria-label="Corte longitudinal de un diente con sus tejidos de soporte">
      <style>{`.dv-sel{filter:drop-shadow(0 0 4px #0a84ff) drop-shadow(0 0 2px #0a84ff)}`}</style>
      <g {...a('hueso', 'Hueso alveolar')}><path d="M20,196 C60,190 85,185 100,178 L200,178 C215,185 240,190 280,196 L280,460 L20,460 Z" fill="#ddd5c7" stroke="#b9ad97" /></g>
      <g {...a('ligamento', 'Ligamento periodontal')}><path d={ROOT} fill="none" stroke="#f0a6a6" strokeWidth={22} /></g>
      <g {...a('cemento', 'Cemento')}><path d={ROOT} fill="none" stroke="#b5a27a" strokeWidth={8} /></g>
      <g {...a('dentina', 'Dentina')}>
        <path d={ROOT} fill="#e9d8a6" />
        <path d={CROWN_DENTIN} fill="#e9d8a6" />
      </g>
      <g {...a('esmalte', 'Esmalte')}><path d={`${CROWN} ${CROWN_DENTIN}`} fillRule="evenodd" fill="#f4f1e8" stroke="#cfc6b0" /></g>
      <g {...a('tubulos', 'Túbulos dentinarios')} stroke="#c9a227" strokeWidth={1} fill="none">{tubules}<path d="M115,80 L185,80 L190,175 L110,175 Z" stroke="transparent" strokeWidth={0} fill="transparent" opacity={0} /></g>
      <g {...a('odontoblastos', 'Capa de odontoblastos')}><path d={PULP} fill="none" stroke="#d16b86" strokeWidth={5} /></g>
      <g {...a('pulpa', 'Pulpa')}><path d={PULP} fill="#e07a7a" transform="translate(150 250) scale(0.93) translate(-150 -250)" /></g>
      <g {...a('encia', 'Encía')}>
        <path d="M18,206 C55,196 84,176 103,144 C106,168 106,188 98,200 C80,205 50,214 18,232 Z" fill="#f2a0b4" stroke="#d67d94" />
        <path d="M282,206 C245,196 216,176 197,144 C194,168 194,188 202,200 C220,205 250,214 282,232 Z" fill="#f2a0b4" stroke="#d67d94" />
      </g>
      <g fontSize="10" fill="#64748b" pointerEvents="none">
        <text x="226" y="60">Corona</text><text x="226" y="330">Raíz</text>
        <line x1="210" y1="170" x2="240" y2="170" stroke="#94a3b8" strokeDasharray="3 2" /><text x="243" y="173">UAC</text>
      </g>
    </svg>
  );
}
