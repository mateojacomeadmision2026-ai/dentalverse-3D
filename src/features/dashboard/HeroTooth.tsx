/** Ilustración SVG ligera para el panel (evita cargar WebGL en la portada). */
export function HeroTooth() {
  return (
    <svg viewBox="0 0 320 280" className="mx-auto w-full max-w-sm drop-shadow-xl" role="img" aria-label="Ilustración de un molar en corte con esmalte, dentina y pulpa">
      <defs>
        <linearGradient id="en" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#dfe8f5" /></linearGradient>
        <linearGradient id="de" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f3e2b3" /><stop offset="1" stopColor="#e2c98a" /></linearGradient>
        <linearGradient id="pu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f08a8a" /><stop offset="1" stopColor="#c94f5d" /></linearGradient>
        <radialGradient id="glow" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#5ac8fa" stopOpacity="0.35" /><stop offset="1" stopColor="#0a84ff" stopOpacity="0" /></radialGradient>
      </defs>
      <circle cx="160" cy="120" r="130" fill="url(#glow)" />
      <path d="M70 70c10-30 40-38 60-30 15 6 20 10 30 10s15-4 30-10c20-8 50 0 60 30 8 25 0 50-8 70H78c-8-20-16-45-8-70z" fill="url(#en)" stroke="#b8c7dc" strokeWidth="2" />
      <path d="M90 80c8-18 30-22 44-16 10 4 16 8 26 8s16-4 26-8c14-6 36-2 44 16 5 14 2 34-4 52l-8 110c-2 14-22 16-26 2l-14-70c-3-10-15-10-18 0l-14 70c-4 14-24 12-26-2l-8-110c-6-18-9-38-4-52z" fill="url(#de)" stroke="#caa65a" strokeWidth="1.5" />
      <path d="M118 96c4-10 14-12 22-8 8 4 14 6 20 6s12-2 20-6c8-4 18-2 22 8 3 8 0 22-4 32l-6 96c-1 6-8 6-9 0l-10-70c-2-6-9-6-11 0l-10 70c-1 6-8 6-9 0l-6-96c-4-10-7-24-4-32z" fill="url(#pu)" opacity="0.9" />
      <g fontSize="11" fill="currentColor" className="text-slate-500" fontFamily="inherit">
        <line x1="250" y1="60" x2="290" y2="40" stroke="currentColor" strokeOpacity=".4" /><text x="252" y="34">Esmalte</text>
        <line x1="236" y1="120" x2="290" y2="120" stroke="currentColor" strokeOpacity=".4" /><text x="252" y="114">Dentina</text>
        <line x1="190" y1="150" x2="290" y2="180" stroke="currentColor" strokeOpacity=".4" /><text x="258" y="196">Pulpa</text>
      </g>
    </svg>
  );
}
