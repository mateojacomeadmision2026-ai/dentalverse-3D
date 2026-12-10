# DentalVerse 3D

Laboratorio universitario virtual de odontología: gratuito, en español, sin cuentas ni APIs de pago y optimizado para iPhone, iPad y escritorio.

> **Aviso:** recurso educativo con pacientes ficticios. No sustituye la formación supervisada ni el juicio clínico, no debe usarse para diagnosticar o tratar a personas reales y **no constituye una acreditación universitaria oficial**.

URL prevista: `https://<usuario>.github.io/dentalverse-3d/`

## Estado actual (fase 1: núcleo)

| Módulo | Estado | Qué incluye |
| --- | --- | --- |
| Dashboard | Disponible | Progreso, accesos, itinerarios, estado de módulos |
| Atlas dental 3D | Parcial | 52 dientes (32 permanentes + 20 temporales) generados por procedimiento desde la morfología de cada pieza (dimensiones, cúspides, número de raíces), selección táctil, rotación, zoom, aislamiento, transparencia, capas (esmalte, dentina, raíz/cemento, pulpa), plano de corte, etiquetas, explicaciones en 3 niveles, encía y hueso alveolar esquemáticos |
| Odontograma | Disponible | FDI, dentición permanente/temporal/mixta, 5 superficies, 7 condiciones, 10 estados, leyenda, historial, deshacer, CPO-D/ceo-d, JSON (exportar/importar con validación), impresión |
| Academia | Parcial | 11 áreas, 14 módulos, 31 lecciones, 59 preguntas de cuestionario, 3 itinerarios, exámenes acumulativos, notas e insignias |
| Laboratorio de histología | Disponible | Corte interactivo, microscopio virtual procedimental (H-E / desgaste, 4 aumentos, desplazamiento), modo de identificación |
| Pacientes virtuales | Parcial | 6 de 20 casos previstos: historia, exploración, odontograma, radiografía sintética con brillo/contraste/zoom, decisiones, justificación escrita y retroalimentación |
| Buscador global, tutorial, tema claro/oscuro, movimiento reducido, calidad 3D adaptativa | Disponible | |

**Pendiente (fases siguientes):** periodontograma, simuladores de operatoria y endodoncia, radiología, ortodoncia, cirugía, implantología, atlas de cabeza y cuello (cráneo, ATM, músculos, nervios, vasos, lengua, glándulas) y los 14 casos restantes. El mapa en la propia app (`/modulos`) refleja este estado.

## Tecnología

React 19 · TypeScript · Vite · Tailwind CSS 4 · React Three Fiber / Three.js / drei · Zustand (persistencia en `localStorage`) · Vitest + Testing Library. SVG para odontograma, cortes y radiografías sintéticas; Canvas 2D para el microscopio.

## Arquitectura

```
src/
  content/      Contenido académico (currículo, morfología dental, histología, casos, bibliografía, mapa de módulos)
  lib/          Lógica pura: numeración FDI, odontograma, evaluación, insignias, búsqueda, detección de calidad
  models/       Modelos 3D: generador procedimental de dientes, disposición de arcadas, escenas y materiales
  store/        Estado persistente (ajustes, progreso, odontograma)
  components/   Componentes de interfaz compartidos
  features/     Páginas y herramientas (atlas, odontograma, academia, histología, casos, biblioteca, perfil)
  test/         Pruebas automatizadas
```

- **Carga diferida**: cada página es un `React.lazy`; Three.js solo se descarga al abrir el atlas.
- **Rendimiento 3D**: geometrías generadas una vez y cacheadas; segmentos, `dpr` y antialiasing según el perfil del dispositivo; `PerformanceMonitor` reduce la resolución si caen los FPS; render bajo demanda (`frameloop="demand"`).
- **Navegación**: `HashRouter`, compatible con subrutas estáticas de GitHub Pages.

## Desarrollo

```bash
npm install
npm run dev        # servidor local
npm test           # pruebas (Vitest)
npm run typecheck
npm run build      # compila en dist/ con base /dentalverse-3d/
```

`BASE_PATH` permite cambiar la subruta (`BASE_PATH=/otro-nombre/ npm run build`).

## Despliegue

El workflow `.github/workflows/deploy.yml` instala, comprueba tipos, ejecuta las pruebas, compila y publica en GitHub Pages en cada push a `main`. Usa el nombre real del repositorio como subruta. En *Settings → Pages* selecciona **Source: GitHub Actions**.

## Rigor científico

Los textos son resúmenes propios basados en la bibliografía listada en `src/content/bibliography.ts` (Wheeler, Ten Cate, Lindhe, Cohen, clasificación periodontal 2017, terminología AAE, ICDAS, guía ADA 2019, etc.). Las dimensiones dentales son valores medios aproximados. Las imágenes radiográficas y microscópicas son **sintéticas** y están etiquetadas como tales. Consulta `docs/CONTENIDO.md`.

## Licencia

Código: MIT. Contenido educativo: CC BY 4.0. Ver `LICENSE`.
