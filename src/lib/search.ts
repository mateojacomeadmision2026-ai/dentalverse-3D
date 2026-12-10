import { MODULES, AREAS } from '../content/curriculum';
import { CASES } from '../content/cases';
import { HISTO_STRUCTURES } from '../content/histology';
import { allTeeth, toothName } from './fdi';
import { ROADMAP } from '../content/roadmap';

export interface SearchItem { id: string; title: string; subtitle: string; to: string; kind: 'Lección' | 'Módulo' | 'Diente' | 'Histología' | 'Caso' | 'Sección'; text: string }

export const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

let index: SearchItem[] | null = null;

export function buildIndex(): SearchItem[] {
  if (index) return index;
  const items: SearchItem[] = [];
  for (const r of ROADMAP) if (r.route) items.push({ id: `sec-${r.id}`, title: r.title, subtitle: r.description, to: r.route, kind: 'Sección', text: r.description });
  items.push({ id: 'sec-biblio', title: 'Biblioteca', subtitle: 'Bibliografía científica', to: '/biblioteca', kind: 'Sección', text: 'referencias libros artículos' });
  items.push({ id: 'sec-perfil', title: 'Perfil académico', subtitle: 'Progreso, insignias y ajustes', to: '/perfil', kind: 'Sección', text: 'progreso insignias notas ajustes tema' });
  for (const m of MODULES) {
    const area = AREAS.find((a) => a.id === m.areaId)?.title ?? '';
    items.push({ id: `mod-${m.id}`, title: m.title, subtitle: `${area} · ${m.level}`, to: `/academia/modulo/${m.id}`, kind: 'Módulo', text: m.description });
    for (const l of m.lessons) {
      items.push({ id: `les-${m.id}-${l.id}`, title: l.title, subtitle: m.title, to: `/academia/modulo/${m.id}/${l.id}`, kind: 'Lección', text: [...l.body, ...l.keyPoints].join(' ') });
    }
  }
  for (const fdi of [...allTeeth('permanent'), ...allTeeth('primary')]) {
    items.push({ id: `tooth-${fdi}`, title: `${fdi} · ${toothName(fdi)}`, subtitle: 'Atlas dental 3D', to: `/atlas?diente=${fdi}`, kind: 'Diente', text: String(fdi) });
  }
  for (const h of HISTO_STRUCTURES) items.push({ id: `histo-${h.id}`, title: h.name, subtitle: 'Laboratorio de histología', to: `/laboratorio/histologia?estructura=${h.id}`, kind: 'Histología', text: [h.summary, ...h.features].join(' ') });
  for (const c of CASES) items.push({ id: `case-${c.id}`, title: c.title, subtitle: `${c.area} · ${c.patient.alias}`, to: `/casos/${c.id}`, kind: 'Caso', text: [c.complaint, c.area, ...c.exam, ...c.differentials, ...c.steps.flatMap((s) => s.options.map((o) => o.text))].join(' ') });
  index = items;
  return items;
}

export function search(query: string, limit = 20): SearchItem[] {
  const qn = normalize(query.trim());
  if (!qn) return [];
  const terms = qn.split(/\s+/);
  const scored: { item: SearchItem; score: number }[] = [];
  for (const item of buildIndex()) {
    const title = normalize(item.title);
    const body = normalize(item.text + ' ' + item.subtitle);
    let score = 0;
    let all = true;
    for (const t of terms) {
      if (title.includes(t)) score += title.startsWith(t) ? 6 : 4;
      else if (body.includes(t)) score += 1;
      else { all = false; break; }
    }
    if (all) scored.push({ item, score: score + (item.kind === 'Sección' ? 1 : 0) });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.item);
}
