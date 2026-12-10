import type { HistoId } from '../../content/histology';

/**
 * Microscopio virtual procedimental. Cada tejido se dibuja con patrones deterministas
 * (hash por celda), de modo que la imagen es estable al desplazar y ampliar.
 * Son esquemas didácticos generados por computadora, no microfotografías.
 */
export type Stain = 'he' | 'ground';

export interface View { x: number; y: number; zoom: number; w: number; h: number }

function hash(i: number, j: number, k = 0): number {
  let h = (i * 374761393 + j * 668265263 + k * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rng(i: number, j: number) {
  let n = 0;
  return () => hash(i, j, ++n);
}

/** Recorre las celdas visibles de una rejilla mundial de tamaño `size`. */
function forCells(v: View, size: number, fn: (cx: number, cy: number, r: () => number, i: number, j: number) => void) {
  const x0 = Math.floor((v.x - v.w / 2 / v.zoom) / size) - 1;
  const x1 = Math.ceil((v.x + v.w / 2 / v.zoom) / size) + 1;
  const y0 = Math.floor((v.y - v.h / 2 / v.zoom) / size) - 1;
  const y1 = Math.ceil((v.y + v.h / 2 / v.zoom) / size) + 1;
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) fn(i * size, j * size, rng(i, j), i, j);
}

const PAL = {
  he: { bg: '#f6d3df', eos: '#e7a2bc', eosDark: '#d17aa0', nuc: '#4b2a7b', nucLight: '#7a5aa8', rbc: '#d2364a', fiber: '#e48fb0', empty: '#fbf7f9' },
  ground: { bg: '#d8cfbf', eos: '#c4b49a', eosDark: '#a8987d', nuc: '#4a3f33', nucLight: '#6d5f50', rbc: '#8b6f55', fiber: '#b8a78b', empty: '#efe9df' },
};

export function drawTissue(ctx: CanvasRenderingContext2D, id: HistoId, v: View, stain: Stain) {
  const P = PAL[stain];
  ctx.save();
  ctx.fillStyle = P.bg;
  ctx.fillRect(0, 0, v.w, v.h);
  // Transformación mundo → pantalla
  ctx.translate(v.w / 2, v.h / 2);
  ctx.scale(v.zoom, v.zoom);
  ctx.translate(-v.x, -v.y);
  const lw = 1 / v.zoom;

  switch (id) {
    case 'esmalte': {
      if (stain === 'he') {
        ctx.fillStyle = P.empty;
        ctx.fillRect(v.x - 5000, v.y - 5000, 10000, 10000);
        break;
      }
      // Prismas en ojo de cerradura (corte transversal)
      forCells(v, 6, (cx, cy, r, _i, j) => {
        const ox = cx + (j % 2 ? 3 : 0) + (r() - 0.5) * 0.6;
        const oy = cy + (r() - 0.5) * 0.6;
        ctx.fillStyle = `rgba(120,100,80,${0.15 + r() * 0.1})`;
        ctx.beginPath();
        ctx.arc(ox, oy, 2.4, Math.PI * 0.1, Math.PI * 0.9, true);
        ctx.lineTo(ox + 1, oy + 4.2);
        ctx.lineTo(ox - 1, oy + 4.2);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(70,55,40,0.55)';
        ctx.lineWidth = 0.35;
        ctx.stroke();
      });
      // Estrías de Retzius
      ctx.strokeStyle = 'rgba(80,60,40,0.22)';
      ctx.lineWidth = 1.4;
      longLines(ctx, v, 40, 0.35);
      break;
    }
    case 'dentina': {
      // Túbulos longitudinales en S
      forCells(v, 5, (cx, cy, r, i) => {
        const base = i * 5;
        ctx.strokeStyle = stain === 'he' ? 'rgba(120,40,90,0.45)' : 'rgba(70,55,40,0.5)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        for (let t = 0; t <= 1.0001; t += 0.25) {
          const y = cy + t * 5;
          const x = base + Math.sin(y / 30) * 6 + (r() - 0.5) * 0.2;
          if (t === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        void cx;
      });
      if (v.zoom > 2.5) {
        // Ramificaciones laterales
        forCells(v, 12, (cx, cy, r) => {
          if (r() > 0.4) return;
          ctx.strokeStyle = 'rgba(100,60,60,0.3)';
          ctx.lineWidth = 0.25;
          ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 2 + r() * 2, cy + 1); ctx.stroke();
        });
      }
      // Línea incremental de von Ebner
      ctx.strokeStyle = 'rgba(90,60,40,0.14)'; ctx.lineWidth = 1;
      longLines(ctx, v, 34, -0.08);
      break;
    }
    case 'tubulos': {
      // Corte transversal: densidad creciente hacia la pulpa (y positiva)
      forCells(v, 4, (cx, cy, r) => {
        const density = Math.min(1, Math.max(0.15, 0.5 + cy / 300));
        if (r() > density) return;
        const rad = 0.5 + density * 0.9;
        const x = cx + (r() - 0.5) * 2.5, y = cy + (r() - 0.5) * 2.5;
        ctx.fillStyle = stain === 'he' ? 'rgba(200,120,160,0.6)' : 'rgba(150,130,100,0.6)';
        ctx.beginPath(); ctx.arc(x, y, rad + 0.6, 0, Math.PI * 2); ctx.fill(); // dentina peritubular
        ctx.fillStyle = P.empty;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
        if (v.zoom > 3) { ctx.fillStyle = P.nucLight; ctx.beginPath(); ctx.arc(x, y, rad * 0.35, 0, Math.PI * 2); ctx.fill(); }
      });
      break;
    }
    case 'odontoblastos': {
      // Predentina (banda superior), odontoblastos en empalizada, zona de Weil, zona rica en células
      const band = (y0: number, y1: number, color: string) => { ctx.fillStyle = color; ctx.fillRect(v.x - 5000, y0, 10000, y1 - y0); };
      band(-5000, -60, stain === 'he' ? '#d98fb0' : '#b8a283');
      band(-60, -30, stain === 'he' ? '#f0bfd3' : '#cdbfa6');
      forCells(v, 5, (cx, _cy, r, i) => {
        if (_cy !== 0) return; // una sola fila de células por columna
        const x = i * 5;
        const h = 30 + r() * 6;
        ctx.fillStyle = stain === 'he' ? 'rgba(220,150,185,0.9)' : 'rgba(170,150,120,0.9)';
        ctx.fillRect(x - 2, -30, 4, h);
        ctx.fillStyle = P.nuc;
        ctx.beginPath(); ctx.ellipse(x, -30 + h * (0.55 + r() * 0.35), 1.5, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(120,60,100,0.6)'; ctx.lineWidth = 0.4;
        ctx.beginPath(); ctx.moveTo(x, -30); ctx.lineTo(x + (r() - 0.5), -80); ctx.stroke(); // prolongación
        void cx;
      });
      // zona rica en células
      forCells(v, 6, (cx, cy, r) => {
        if (cy < 20) return;
        const p = cy < 45 ? 0.08 : 0.6;
        if (r() > p) return;
        ctx.fillStyle = P.nuc;
        ctx.beginPath(); ctx.ellipse(cx + r() * 4, cy + r() * 4, 1.6, 1.1, r() * 3, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }
    case 'pulpa': {
      forCells(v, 9, (cx, cy, r) => {
        // fibroblastos estrellados
        const x = cx + r() * 7, y = cy + r() * 7;
        ctx.strokeStyle = 'rgba(160,90,140,0.4)'; ctx.lineWidth = 0.4;
        for (let k = 0; k < 3; k++) { const a = r() * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * 5, y + Math.sin(a) * 5); ctx.stroke(); }
        ctx.fillStyle = P.nuc;
        ctx.beginPath(); ctx.ellipse(x, y, 1.6, 1, r() * 3, 0, Math.PI * 2); ctx.fill();
      });
      forCells(v, 60, (cx, cy, r) => {
        if (r() > 0.5) return;
        // vaso sanguíneo con eritrocitos
        const x = cx + r() * 30, y = cy + r() * 30, R = 6 + r() * 7;
        ctx.strokeStyle = P.eosDark; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(x, y, R, R * 0.7, r(), 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = P.rbc;
        for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + (r() - 0.5) * R, y + (r() - 0.5) * R * 0.6, 1.2, 0, Math.PI * 2); ctx.fill(); }
        // haz nervioso
        if (r() > 0.5) {
          ctx.fillStyle = 'rgba(230,180,205,0.9)';
          ctx.beginPath(); ctx.ellipse(x + 20, y + 10, 8, 5, 0.3, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = 'rgba(150,80,120,0.5)'; ctx.lineWidth = 0.4;
          for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + 13, y + 10 + k); ctx.lineTo(x + 27, y + 10 + k + 2); ctx.stroke(); }
        }
      });
      break;
    }
    case 'cemento': {
      // Dentina a la izquierda, cemento celular al centro, ligamento a la derecha
      ctx.fillStyle = stain === 'he' ? '#e3a6c2' : '#c2b190'; ctx.fillRect(-5000, -5000, 4960, 10000);
      ctx.fillStyle = stain === 'he' ? '#eab7cf' : '#cfc0a2'; ctx.fillRect(-40, -5000, 80, 10000);
      forCells(v, 14, (cx, cy, r) => {
        if (cx < -36 || cx > 34) return;
        const x = cx + r() * 6, y = cy + r() * 6;
        ctx.fillStyle = P.empty;
        ctx.beginPath(); ctx.ellipse(x, y, 3, 2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = P.nuc; ctx.beginPath(); ctx.ellipse(x, y, 1.4, 1, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(80,50,60,0.5)'; ctx.lineWidth = 0.35;
        for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x + 2, y); ctx.lineTo(x + 7 + r() * 3, y + (r() - 0.5) * 6); ctx.stroke(); }
      });
      // líneas incrementales
      ctx.strokeStyle = 'rgba(100,60,70,0.25)'; ctx.lineWidth = 0.6;
      for (let x = -30; x <= 30; x += 12) { ctx.beginPath(); ctx.moveTo(x, v.y - 5000); ctx.lineTo(x, v.y + 5000); ctx.stroke(); }
      drawFibers(ctx, v, 40, P, lw);
      break;
    }
    case 'ligamento': {
      ctx.fillStyle = stain === 'he' ? '#eab7cf' : '#cfc0a2'; ctx.fillRect(-5000, -5000, 4920, 10000); // cemento
      ctx.fillStyle = stain === 'he' ? '#e2a0bd' : '#c9b99c'; ctx.fillRect(80, -5000, 4920, 10000);    // hueso
      drawFibers(ctx, v, -80, P, lw, 80);
      forCells(v, 30, (cx, cy, r) => {
        if (cx < -60 || cx > 60 || r() > 0.3) return;
        ctx.strokeStyle = P.eosDark; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = P.rbc; ctx.beginPath(); ctx.arc(cx, cy, 1.2, 0, Math.PI * 2); ctx.fill();
      });
      break;
    }
    case 'encia': {
      // Epitelio con crestas (y < f(x)), queratina arriba, lámina propia abajo
      const boundary = (x: number) => 20 + Math.max(0, Math.sin(x / 14)) * 35;
      ctx.fillStyle = stain === 'he' ? '#f7c9db' : '#d7cbb5';
      ctx.fillRect(v.x - 5000, -5000, 10000, 4960);
      ctx.fillStyle = stain === 'he' ? '#f3a9c6' : '#cbbb9e';
      ctx.fillRect(v.x - 5000, -60, 10000, 20); // capa queratinizada
      ctx.fillStyle = stain === 'he' ? '#f8d8e4' : '#e0d6c4';
      ctx.beginPath(); ctx.moveTo(v.x - 2000, -40);
      for (let x = v.x - 2000; x <= v.x + 2000; x += 2) ctx.lineTo(x, boundary(x));
      ctx.lineTo(v.x + 2000, -40); ctx.closePath(); ctx.fill();
      forCells(v, 5, (cx, cy, r) => {
        if (cy < -38 || cy > boundary(cx) - 2) return;
        const basal = boundary(cx) - cy < 6;
        ctx.fillStyle = basal ? P.nuc : P.nucLight;
        ctx.beginPath(); ctx.ellipse(cx + r() * 3, cy + r() * 3, basal ? 1.2 : 1.5, basal ? 1.6 : 1, 0, 0, Math.PI * 2); ctx.fill();
      });
      forCells(v, 8, (cx, cy, r) => {
        if (cy <= boundary(cx) + 2) return;
        ctx.strokeStyle = P.fiber; ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.quadraticCurveTo(cx + 4, cy + r() * 4, cx + 8, cy + 2); ctx.stroke();
        if (r() > 0.7) { ctx.fillStyle = P.nuc; ctx.beginPath(); ctx.ellipse(cx + 3, cy + 2, 1.6, 0.8, 0.2, 0, Math.PI * 2); ctx.fill(); }
      });
      break;
    }
    case 'hueso': {
      ctx.fillStyle = stain === 'he' ? '#e59bbb' : '#c9b99c';
      ctx.fillRect(v.x - 5000, v.y - 5000, 10000, 10000);
      forCells(v, 70, (cx, cy, r) => {
        const x = cx + (r() - 0.5) * 20, y = cy + (r() - 0.5) * 20;
        ctx.strokeStyle = stain === 'he' ? 'rgba(160,60,110,0.45)' : 'rgba(90,70,50,0.45)';
        ctx.lineWidth = 0.7;
        for (let k = 1; k <= 6; k++) { ctx.beginPath(); ctx.arc(x, y, 4 + k * 4.5, 0, Math.PI * 2); ctx.stroke(); }
        ctx.fillStyle = P.empty; ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = P.rbc; ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill();
        for (let k = 0; k < 10; k++) {
          const a = r() * Math.PI * 2, d = 8 + r() * 22;
          ctx.fillStyle = P.nuc;
          ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.8, 0.9, a + Math.PI / 2, 0, Math.PI * 2); ctx.fill();
        }
      });
      break;
    }
  }
  ctx.restore();
}

/** Líneas incrementales continuas (paralelas, pendiente `slope`). */
function longLines(ctx: CanvasRenderingContext2D, v: View, spacing: number, slope: number) {
  const half = Math.max(v.w, v.h) / v.zoom;
  const x0 = v.x - half, x1 = v.x + half;
  const k0 = Math.floor((v.y - half - Math.abs(slope) * half * 2) / spacing);
  const k1 = Math.ceil((v.y + half + Math.abs(slope) * half * 2) / spacing);
  for (let k = k0; k <= k1; k++) {
    const y = k * spacing;
    ctx.beginPath(); ctx.moveTo(x0, y + slope * (x0 - v.x)); ctx.lineTo(x1, y + slope * (x1 - v.x)); ctx.stroke();
  }
}

function drawFibers(ctx: CanvasRenderingContext2D, v: View, xStart: number, P: typeof PAL.he, lw: number, xEnd = 5000) {
  forCells(v, 6, (cx, cy, r) => {
    if (cx < xStart || cx > xEnd) return;
    ctx.strokeStyle = P.fiber; ctx.lineWidth = Math.max(0.6, lw);
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 8, cy - 5 + r()); ctx.stroke(); // fibras oblicuas
    if (r() > 0.85) { ctx.fillStyle = P.nuc; ctx.beginPath(); ctx.ellipse(cx + 4, cy - 2.5, 2.2, 0.7, -0.55, 0, Math.PI * 2); ctx.fill(); }
  });
}

export const MAGNIFICATIONS = [{ label: '10×', zoom: 1 }, { label: '20×', zoom: 2 }, { label: '40×', zoom: 4 }, { label: '100×', zoom: 8 }];
