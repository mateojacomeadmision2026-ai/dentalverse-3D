# Guía de contenido y contribución

## Principios
1. Precisión antes que espectacularidad: cada afirmación debe poder rastrearse a una referencia de `src/content/bibliography.ts`.
2. Pacientes ficticios siempre; nunca datos reales.
3. Imágenes: solo sintéticas o con licencia compatible, siempre etiquetadas.
4. Los simuladores son conceptuales: no ofrecen pautas de dosificación ni instrucciones de intervención sobre personas reales.
5. Un módulo solo se marca como «disponible» en `src/content/roadmap.ts` cuando funciona de verdad.

## Añadir un módulo de la academia
Edita `src/content/curriculum.ts`: añade el módulo (área existente, nivel, lecciones con `refs`, cuestionario de ≥4 preguntas) e inclúyelo en un itinerario. Las pruebas de `src/test/integrity.test.ts` validan ids, referencias y respuestas.

## Añadir un caso clínico
Edita `src/content/cases.ts`. Cada paso de respuesta única necesita exactamente una opción correcta; los de respuesta múltiple, al menos una. Los dientes deben ser números FDI válidos.

## Morfología dental
`src/content/teeth.ts` define dimensiones, cúspides y raíces por posición; `src/models/toothGeometry.ts` construye la geometría a partir de esos datos.
