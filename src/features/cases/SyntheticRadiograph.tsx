import { useState } from 'react';
import { morphologyFor } from '../../content/teeth';
import type { SyntheticStudy } from '../../content/cases';
import { parseFdi } from '../../lib/fdi';

/**
 * Radiografía SINTÉTICA dibujada en SVG a partir de la morfología de cada diente.
 * Etiquetada explícitamente: no es una imagen de un paciente real.
 */
export function SyntheticRadiograph({ study }: { study: SyntheticStudy }) {
  const [brightness, setBrightness] = useState(1);
  const [contrast, setContrast] = useState(1.1);
  const [zoom, setZoom] = useState(1);
  const W = 120 * study.teeth.length;
  const H = 300;
  const upperView = study.view !== 'bitewing' && study.teeth.every((t) => parseFdi(t).arch === 'upper');
  const bitewing = study.view === 'bitewing';
  const rows: number[][] = bitewing
    ? [study.teeth.filter((t) => parseFdi(t).arch === 'upper'), study.teeth.filter((t) => parseFdi(t).arch === 'lower')]
    : [study.teeth];
  const colW = W / Math.max(...rows.map((r) => r.length));
  const scale = bitewing ? 5 : 7;

  return (
    <figure className="space-y-2">
      <div className="overflow-hidden rounded-2xl bg-black">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full origin-center transition-transform" style={{ filter: `brightness(${brightness}) contrast(${contrast})`, transform: `scale(${zoom})` }} role="img" aria-label={`Radiografía sintética: ${study.description}`}>
          <defs>
            <filter id="blur"><feGaussianBlur stdDeviation="1.2" /></filter>
            <radialGradient id="les"><stop offset="0" stopColor="#000" stopOpacity="0.95" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
          </defs>
          <rect width={W} height={H} fill="#2b2b2b" />
          {rows.map((row, ri) => {
            const isUpper = bitewing ? ri === 0 : upperView;
            const baseY = bitewing ? H / 2 + (isUpper ? -6 : 6) : isUpper ? H - 40 : 40;
            const dir = isUpper ? 1 : -1; // corona hacia abajo en superiores
            return row.map((fdi, i) => {
              const m = morphologyFor(fdi);
              const cx = colW * (i + 0.5);
              const ch = m.crownHeight * scale, cw = m.md * scale;
              const crownTip = baseY; // plano oclusal
              const cej = crownTip - dir * ch * (bitewing ? 1 : 1);
              const f = study.findings.filter((x) => x.fdi === fdi);
              const rootLen = Math.max(...m.roots.map((r) => r.length)) * scale;
              const rootEls = m.roots.map((r, k) => {
                const rx = cx + r.x * (m.cervMd / 2) * scale + r.spreadX * scale * 0.4;
                const top = cej, bot = cej - dir * r.length * scale;
                const w0 = Math.max(4, r.rx * scale * 0.9);
                return <path key={k} d={`M${rx - w0},${top} Q${rx - w0 * 0.6},${(top + bot) / 2} ${rx},${bot} Q${rx + w0 * 0.6},${(top + bot) / 2} ${rx + w0},${top} Z`} fill="#bdbdbd" />;
              });
              const crown = `M${cx - cw * 0.38},${cej} C${cx - cw * 0.55},${cej + dir * ch * 0.3} ${cx - cw * 0.5},${crownTip - dir * 4} ${cx - cw * 0.3},${crownTip} L${cx + cw * 0.3},${crownTip} C${cx + cw * 0.5},${crownTip - dir * 4} ${cx + cw * 0.55},${cej + dir * ch * 0.3} ${cx + cw * 0.38},${cej} Z`;
              const boneLoss = f.some((x) => x.kind === 'bone-loss');
              const crestY = cej - dir * (boneLoss ? rootLen * 0.45 : 1.5 * scale);
              return (
                <g key={fdi} filter="url(#blur)">
                  <rect x={cx - colW / 2} y={dir > 0 ? crestY - 400 : crestY} width={colW} height={400} fill="#5a5a5a" opacity={0.75} />
                  {rootEls}
                  <path d={crown} fill="#efefef" />
                  {/* cámara pulpar y conductos */}
                  <path d={`M${cx - cw * 0.14},${cej + dir * ch * 0.35} L${cx + cw * 0.14},${cej + dir * ch * 0.35} L${cx + 3},${cej - dir * rootLen * 0.95} L${cx - 3},${cej - dir * rootLen * 0.95} Z`} fill="#6e6e6e" />
                  {f.map((x, k) => {
                    if (x.kind === 'restoration') return <rect key={k} x={cx - cw * 0.18} y={Math.min(crownTip, crownTip - dir * ch * 0.3)} width={cw * 0.36} height={ch * 0.3} fill="#ffffff" />;
                    if (x.kind === 'caries' || x.kind === 'deep-caries') {
                      const side = x.side === 'M' ? -1 : x.side === 'D' ? 1 : 0;
                      const depth = x.kind === 'deep-caries' ? 0.42 : 0.26;
                      return <ellipse key={k} cx={cx + side * cw * (0.5 - depth / 2)} cy={crownTip - dir * ch * 0.45} rx={cw * depth} ry={ch * 0.2} fill="url(#les)" />;
                    }
                    if (x.kind === 'periapical') return <circle key={k} cx={cx} cy={cej - dir * rootLen} r={scale * 3.2} fill="url(#les)" />;
                    if (x.kind === 'impacted') return null;
                    return null;
                  })}
                </g>
              );
            });
          })}
          <text x={8} y={H - 10} fill="#fff" fontSize={12} opacity={0.85}>IMAGEN SINTÉTICA · GENERADA POR COMPUTADORA · USO EDUCATIVO</text>
          <text x={W - 8} y={18} fill="#fff" fontSize={12} textAnchor="end" opacity={0.85}>{study.teeth.join(' · ')}</text>
        </svg>
      </div>
      <div className="grid gap-2 text-xs sm:grid-cols-3">
        <label>Brillo<input type="range" min={0.5} max={1.6} step={0.05} value={brightness} onChange={(e) => setBrightness(+e.target.value)} className="w-full accent-[#0a84ff]" /></label>
        <label>Contraste<input type="range" min={0.6} max={2} step={0.05} value={contrast} onChange={(e) => setContrast(+e.target.value)} className="w-full accent-[#0a84ff]" /></label>
        <label>Zoom<input type="range" min={1} max={2.5} step={0.1} value={zoom} onChange={(e) => setZoom(+e.target.value)} className="w-full accent-[#0a84ff]" /></label>
      </div>
      <figcaption className="text-sm text-slate-600 dark:text-slate-400"><span className="font-semibold">{study.title}.</span> {study.description}</figcaption>
    </figure>
  );
}
