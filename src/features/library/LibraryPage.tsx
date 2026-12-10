import { useMemo, useState } from 'react';
import { BIBLIOGRAPHY } from '../../content/bibliography';
import { PageHeader } from '../../components/ui';
import { normalize } from '../../lib/search';

export default function LibraryPage() {
  const [q, setQ] = useState('');
  const areas = useMemo(() => [...new Set(BIBLIOGRAPHY.map((r) => r.area))].sort(), []);
  const list = BIBLIOGRAPHY.filter((r) => !q || normalize(`${r.title} ${r.authors} ${r.area}`).includes(normalize(q)));
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Biblioteca" title="Bibliografía científica"
        subtitle="Fuentes de referencia utilizadas para redactar los contenidos. DentalVerse ofrece resúmenes educativos propios; consulta siempre las obras originales y las guías vigentes." />
      <input className="input max-w-md" placeholder="Filtrar por título, autor o área…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filtrar bibliografía" />
      {areas.map((a) => {
        const items = list.filter((r) => r.area === a);
        if (!items.length) return null;
        return (
          <section key={a}>
            <h2 className="mb-2 text-lg font-bold">{a}</h2>
            <ul className="card divide-y divide-black/5 dark:divide-white/10">
              {items.map((r) => (
                <li key={r.id} className="p-4 text-sm">
                  <p className="font-semibold">{r.title}</p>
                  <p className="text-slate-500">{r.authors} · {r.source} · {r.year}</p>
                  {r.url && <a href={r.url} target="_blank" rel="noreferrer noopener" className="text-accent hover:underline">{r.url}</a>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="card p-5 text-sm text-slate-600 dark:text-slate-400">
        <p className="mb-1 font-semibold text-slate-900 dark:text-white">Política de imágenes</p>
        Las imágenes radiográficas y microscópicas de DentalVerse 3D son <strong>sintéticas</strong>, generadas por computadora y etiquetadas como tales. No se utilizan imágenes de pacientes reales.
      </div>
    </div>
  );
}
