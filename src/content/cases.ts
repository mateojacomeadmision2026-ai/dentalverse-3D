import type { Surface, SurfaceCondition, ToothStatus } from '../lib/odontogram';

export interface CaseOption { text: string; correct: boolean; feedback: string }
export interface CaseStep { id: string; title: string; prompt: string; options: CaseOption[]; multiple?: boolean }
export type FindingKind = 'caries' | 'periapical' | 'bone-loss' | 'restoration' | 'impacted' | 'deep-caries';
export interface SyntheticStudy {
  title: string;
  view: 'periapical' | 'bitewing' | 'panoramic-segment';
  teeth: number[];
  findings: { fdi: number; kind: FindingKind; side?: 'M' | 'D' | 'O' }[];
  description: string;
}
export interface CaseToothFinding { fdi: number; status?: ToothStatus; surfaces?: Partial<Record<Surface, SurfaceCondition>> }

export interface ClinicalCase {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  area: string;
  patient: { alias: string; age: number; sex: 'F' | 'M' };
  complaint: string;
  history: string[];
  medical: string[];
  symptoms: string[];
  exam: string[];
  dentition: 'permanent' | 'mixed';
  odontogram: CaseToothFinding[];
  studies: SyntheticStudy[];
  differentials: string[];
  steps: CaseStep[];
  rubric: { concept: string; terms: string[] }[];
  takeaways: string[];
  refs: string[];
}

const o = (text: string, correct: boolean, feedback: string): CaseOption => ({ text, correct, feedback });

export const CASES: ClinicalCase[] = [
  {
    id: 'caso-01-mancha-blanca', title: 'Revisión infantil y fisuras profundas', difficulty: 1, area: 'Cariología / Odontopediatría',
    patient: { alias: 'Paciente ficticia «Lucía»', age: 8, sex: 'F' },
    complaint: '«Venimos a revisión; le salieron muelas nuevas atrás».',
    history: ['Primera visita en dos años.', 'Cepillado una vez al día, sin supervisión.', 'Consumo de bebidas azucaradas entre comidas casi a diario.'],
    medical: ['Sin antecedentes médicos relevantes.', 'Sin alergias conocidas.', 'ASA I.'],
    symptoms: ['Sin dolor.'],
    exam: ['Dentición mixta.', 'Placa visible en molares permanentes.', '36 y 46: fisuras profundas; en 36, tras secar, opacidad blanca rugosa en el fondo de la fisura sin cavitación.', 'Encía con leve inflamación marginal.'],
    dentition: 'mixed',
    odontogram: [
      { fdi: 36, surfaces: { O: 'caries' } },
      { fdi: 75, surfaces: { O: 'ionomero' } },
    ],
    studies: [{ title: 'Aleta de mordida izquierda (sintética)', view: 'bitewing', teeth: [75, 36, 65, 26], findings: [{ fdi: 75, kind: 'restoration', side: 'O' }], description: 'Sin radiolucidez dentinaria en 36. Restauración oclusal en 75.' }],
    differentials: ['Lesión de caries no cavitada activa (ICDAS 2)', 'Hipomineralización incisivo-molar (HIM)', 'Fluorosis'],
    steps: [
      { id: 's1', title: 'Clasificación', prompt: '¿Cómo clasificarías la lesión oclusal de 36 según ICDAS?', options: [o('ICDAS 0', false, 'Hay un cambio visible tras el secado.'), o('ICDAS 2 (cambio visible en esmalte húmedo/seco, sin cavidad)', true, 'Opacidad en el fondo de la fisura sin cavitación ni sombra dentinaria.'), o('ICDAS 5', false, 'No hay cavidad con dentina visible.'), o('ICDAS 6', false, 'Corresponde a cavidad extensa.')] },
      { id: 's2', title: 'Actividad', prompt: 'La superficie es rugosa, opaca y está cubierta de placa. ¿Actividad de la lesión?', options: [o('Probablemente activa', true, 'Rugosidad, opacidad y placa sugieren actividad.'), o('Detenida', false, 'Las lesiones detenidas suelen ser lisas y brillantes.')] },
      { id: 's3', title: 'Manejo educativo', prompt: '¿Qué opciones son coherentes con un enfoque de mínima intervención? (varias)', multiple: true, options: [o('Sellante de fosas y fisuras en 36', true, 'Los sellantes pueden detener lesiones no cavitadas oclusales.'), o('Instrucción de higiene con pasta fluorada y apoyo de los cuidadores', true, 'El control del biofilm es la base.'), o('Consejo dietético sobre azúcares entre comidas', true, 'La frecuencia de azúcares es un factor clave.'), o('Preparación cavitaria inmediata de clase I amplia', false, 'Sería sobretratamiento de una lesión no cavitada.')] },
    ],
    rubric: [{ concept: 'Actividad de la lesión', terms: ['activa', 'actividad'] }, { concept: 'Manejo no invasivo', terms: ['sellante', 'flúor', 'fluor', 'no invasiv'] }, { concept: 'Control de factores de riesgo', terms: ['dieta', 'azúcar', 'azucar', 'higiene', 'biofilm', 'placa'] }],
    takeaways: ['Detectar no es lo mismo que restaurar.', 'La actividad y el riesgo guían el manejo.', 'Los primeros molares recién erupcionados son vulnerables.'],
    refs: ['icdas', 'pitts2017'],
  },
  {
    id: 'caso-02-sensibilidad', title: 'Sensibilidad breve al frío', difficulty: 2, area: 'Operatoria / Endodoncia',
    patient: { alias: 'Paciente ficticio «Andrés»', age: 24, sex: 'M' },
    complaint: '«Me molesta un diente de arriba cuando tomo algo frío».',
    history: ['Molestia de dos semanas en el lado derecho superior.', 'Dolor provocado, de pocos segundos, que cede al retirar el estímulo.', 'Sin dolor espontáneo ni nocturno.'],
    medical: ['Sano. ASA I.'],
    symptoms: ['Dolor provocado por frío y dulces, breve.'],
    exam: ['14: sombra oscura en el reborde marginal distal.', 'Percusión y palpación: sin respuesta anormal.', 'Prueba de frío en 14: respuesta aumentada que desaparece en 1–2 s; dientes control con respuesta normal.'],
    dentition: 'permanent',
    odontogram: [{ fdi: 14, surfaces: { D: 'caries' } }, { fdi: 16, surfaces: { O: 'resina' } }],
    studies: [{ title: 'Aleta de mordida derecha (sintética)', view: 'bitewing', teeth: [14, 15, 16, 44, 45, 46], findings: [{ fdi: 14, kind: 'caries', side: 'D' }, { fdi: 16, kind: 'restoration', side: 'O' }], description: 'Radiolucidez distal en 14 que alcanza la mitad externa de la dentina, lejos de la pulpa.' }],
    differentials: ['Pulpitis reversible por caries', 'Hipersensibilidad dentinaria', 'Fisura coronaria'],
    steps: [
      { id: 's1', title: 'Diagnóstico pulpar', prompt: '¿Qué diagnóstico pulpar es más probable en 14?', options: [o('Pulpa normal', false, 'La respuesta exagerada al frío con causa evidente sugiere inflamación.'), o('Pulpitis reversible', true, 'Dolor provocado breve, sin dolor espontáneo y con causa identificable.'), o('Pulpitis irreversible sintomática', false, 'No hay dolor persistente ni espontáneo.'), o('Necrosis pulpar', false, 'El diente responde al frío.')] },
      { id: 's2', title: 'Diagnóstico periapical', prompt: '¿Diagnóstico periapical?', options: [o('Tejidos apicales normales', true, 'Sin dolor a la percusión ni palpación, sin hallazgos radiográficos.'), o('Periodontitis apical sintomática', false, 'La percusión es normal.'), o('Absceso apical crónico', false, 'No hay fístula ni radiolucidez.')] },
      { id: 's3', title: 'Plan conceptual', prompt: '¿Qué plan es coherente?', options: [o('Eliminar la lesión cariosa y restaurar (p. ej., resina clase II), con control posterior', true, 'Eliminar la causa permite la resolución de la inflamación.'), o('Tratamiento de conductos inmediato', false, 'Innecesario en una pulpitis reversible.'), o('Antibióticos', false, 'No están indicados.'), o('Extracción', false, 'Desproporcionado.')] },
    ],
    rubric: [{ concept: 'Respuesta breve al frío', terms: ['breve', 'segundos', 'cede', 'no persiste'] }, { concept: 'Eliminar la causa', terms: ['caries', 'restaur', 'resina'] }, { concept: 'Pruebas comparativas', terms: ['control', 'comparar', 'contralateral'] }],
    takeaways: ['La duración de la respuesta tras el estímulo es clave.', 'Siempre comparar con dientes control.'],
    refs: ['aae2009', 'cohen', 'sturdevant'],
  },
  {
    id: 'caso-03-dolor-nocturno', title: 'Dolor espontáneo que no la deja dormir', difficulty: 3, area: 'Endodoncia',
    patient: { alias: 'Paciente ficticia «Marta»', age: 35, sex: 'F' },
    complaint: '«Me duele mucho la muela de abajo, sobre todo por la noche».',
    history: ['Dolor desde hace tres días, espontáneo, pulsátil, que la despierta.', 'El frío desencadena dolor que dura varios minutos.', 'Ha tomado analgésicos de venta libre con alivio parcial.'],
    medical: ['Hipotiroidismo controlado con levotiroxina. ASA II.', 'Sin alergias.'],
    symptoms: ['Dolor espontáneo intenso.', 'Dolor prolongado tras el frío.', 'Leve dolor al masticar.'],
    exam: ['46: caries oclusal y mesial extensa.', 'Frío: dolor intenso que persiste ~40 s tras retirar el estímulo.', 'Percusión vertical: ligeramente dolorosa.', 'Sin tumefacción, sin fiebre.'],
    dentition: 'permanent',
    odontogram: [{ fdi: 46, surfaces: { O: 'caries', M: 'caries' } }, { fdi: 36, surfaces: { O: 'amalgama' } }],
    studies: [{ title: 'Periapical de 46 (sintética)', view: 'periapical', teeth: [45, 46, 47], findings: [{ fdi: 46, kind: 'deep-caries', side: 'M' }], description: 'Radiolucidez coronaria muy próxima al cuerno pulpar mesial. Espacio del ligamento apical ligeramente ensanchado; sin radiolucidez periapical franca.' }],
    differentials: ['Pulpitis irreversible sintomática', 'Pulpitis reversible', 'Síndrome de diente fisurado', 'Dolor referido de otro diente'],
    steps: [
      { id: 's1', title: 'Diagnóstico pulpar', prompt: '¿Diagnóstico pulpar más probable de 46?', options: [o('Pulpitis reversible', false, 'El dolor espontáneo y persistente indica irreversibilidad.'), o('Pulpitis irreversible sintomática', true, 'Dolor espontáneo, nocturno y prolongado tras el frío.'), o('Necrosis pulpar', false, 'El diente responde al frío de forma exagerada.')] },
      { id: 's2', title: 'Diagnóstico periapical', prompt: 'Considerando la percusión dolorosa:', options: [o('Tejidos apicales normales', false, 'Hay dolor a la percusión.'), o('Periodontitis apical sintomática', true, 'Dolor a la percusión con ligamento ligeramente ensanchado.'), o('Absceso apical agudo', false, 'No hay tumefacción.')] },
      { id: 's3', title: 'Conducta educativa', prompt: '¿Qué afirmaciones son correctas? (varias)', multiple: true, options: [o('El manejo de urgencia es local (p. ej., pulpotomía o pulpectomía) dentro de un plan de endodoncia o, según el caso, extracción', true, 'Eliminar el tejido inflamado alivia el dolor.'), o('Prescribir antibióticos aliviará el dolor', false, 'Las guías desaconsejan antibióticos en pulpitis irreversible en pacientes sanos.'), o('Los analgésicos son complementarios al tratamiento local', true, 'No sustituyen la intervención sobre la causa.'), o('Debe confirmarse el diente causal con pruebas y radiografía', true, 'El dolor pulpar puede ser referido.')] },
    ],
    rubric: [{ concept: 'Dolor persistente/espontáneo', terms: ['espontáneo', 'espontaneo', 'persist', 'nocturno', 'prolongad'] }, { concept: 'Tratamiento local', terms: ['pulpotom', 'pulpectom', 'endodonc', 'conducto'] }, { concept: 'Uso prudente de antibióticos', terms: ['sin antibiótico', 'no antibiótico', 'antibiótico no', 'no están indicados', 'no indicado'] }],
    takeaways: ['Dolor espontáneo y prolongado → irreversible.', 'Los antibióticos no tratan el dolor pulpar.'],
    refs: ['aae2009', 'ada2019', 'cohen'],
  },
  {
    id: 'caso-04-fistula', title: 'Un «granito» en la encía', difficulty: 3, area: 'Endodoncia / Traumatología',
    patient: { alias: 'Paciente ficticio «Jorge»', age: 45, sex: 'M' },
    complaint: '«Me sale un granito en la encía de arriba que a veces suelta un líquido».',
    history: ['Traumatismo en el incisivo superior izquierdo hace 15 años (accidente deportivo).', 'El diente se ha oscurecido progresivamente.', 'Sin dolor actual.'],
    medical: ['Hipertensión controlada. ASA II.'],
    symptoms: ['Asintomático salvo la lesión intermitente en la encía.'],
    exam: ['21: discromía gris.', 'Tracto sinuoso (fístula) en la mucosa vestibular a nivel apical de 21.', 'Frío y prueba eléctrica: sin respuesta en 21; dientes control responden.', 'Percusión y palpación: normales. Sondaje periodontal ≤ 3 mm.'],
    dentition: 'permanent',
    odontogram: [{ fdi: 21 }],
    studies: [{ title: 'Periapical de 21 (sintética)', view: 'periapical', teeth: [11, 21, 22], findings: [{ fdi: 21, kind: 'periapical' }], description: 'Radiolucidez periapical bien delimitada en 21. Conducto de calibre similar al de 11. Un trazado de la fístula con un cono de gutapercha señalaría su origen.' }],
    differentials: ['Necrosis pulpar con absceso apical crónico', 'Lesión de origen periodontal', 'Quiste radicular'],
    steps: [
      { id: 's1', title: 'Diagnóstico pulpar', prompt: '¿Diagnóstico pulpar de 21?', options: [o('Pulpa normal', false, 'No responde a pruebas de sensibilidad.'), o('Pulpitis irreversible asintomática', false, 'No hay respuesta.'), o('Necrosis pulpar', true, 'Sin respuesta a pruebas, discromía y antecedente traumático.')] },
      { id: 's2', title: 'Diagnóstico periapical', prompt: '¿Diagnóstico periapical?', options: [o('Periodontitis apical asintomática', false, 'La fístula indica drenaje: absceso crónico.'), o('Absceso apical crónico', true, 'Lesión con tracto sinuoso, poca o ninguna molestia.'), o('Absceso apical agudo', false, 'No hay dolor ni tumefacción.')] },
      { id: 's3', title: 'Razonamiento', prompt: '¿Por qué es útil trazar la fístula con un cono de gutapercha?', options: [o('Para identificar el origen de la lesión en la radiografía', true, 'El cono radiopaco señala el diente causal.'), o('Para tratarla definitivamente', false, 'Es una maniobra diagnóstica.'), o('Para medir la longitud de trabajo', false, 'No tiene esa finalidad.')] },
    ],
    rubric: [{ concept: 'Ausencia de respuesta pulpar', terms: ['no responde', 'sin respuesta', 'necrosis'] }, { concept: 'Fístula como drenaje', terms: ['fístula', 'fistula', 'tracto sinuoso', 'drenaje'] }, { concept: 'Antecedente traumático', terms: ['trauma', 'traumatismo', 'golpe'] }],
    takeaways: ['Un diente puede necrosarse años después de un trauma.', 'Fístula + necrosis = absceso apical crónico.'],
    refs: ['aae2009', 'cohen'],
  },
  {
    id: 'caso-05-periodontitis', title: 'Encías que sangran y dientes que se separan', difficulty: 4, area: 'Periodoncia',
    patient: { alias: 'Paciente ficticia «Elena»', age: 52, sex: 'F' },
    complaint: '«Me sangran las encías y noto los dientes de abajo más separados».',
    history: ['Sangrado al cepillado desde hace años.', 'Halitosis referida por su pareja.', 'Nunca ha recibido tratamiento periodontal.'],
    medical: ['Fumadora de 15 cigarrillos/día. Sin diabetes (HbA1c reciente normal). ASA II.'],
    symptoms: ['Sangrado gingival.', 'Leve movilidad en incisivos inferiores.'],
    exam: ['Placa y cálculo generalizados.', 'Sangrado al sondaje en el 45 % de los sitios.', 'Profundidades de sondaje de hasta 6 mm en molares e incisivos inferiores.', 'Pérdida de inserción interdental máxima de 5 mm.', 'Movilidad grado I en 31, 41. Sin dientes perdidos por periodontitis.'],
    dentition: 'permanent',
    odontogram: [{ fdi: 18, status: 'ausente' }, { fdi: 38, status: 'ausente' }],
    studies: [{ title: 'Periapicales de incisivos inferiores (sintética)', view: 'periapical', teeth: [32, 31, 41, 42], findings: [{ fdi: 31, kind: 'bone-loss' }, { fdi: 41, kind: 'bone-loss' }], description: 'Pérdida ósea horizontal que alcanza el tercio medio radicular. Cálculo subgingival visible.' }],
    differentials: ['Periodontitis', 'Gingivitis inducida por biofilm', 'Enfermedad periodontal necrosante'],
    steps: [
      { id: 's1', title: 'Estadio', prompt: 'CAL interdental máxima 5 mm, pérdida ósea al tercio medio, sin pérdida dentaria por periodontitis, PS hasta 6 mm. ¿Estadio?', options: [o('Estadio I', false, 'CAL 1–2 mm.'), o('Estadio II', false, 'CAL 3–4 mm.'), o('Estadio III', true, 'CAL ≥ 5 mm, pérdida ósea hasta el tercio medio o más y PS ≥ 6 mm; la complejidad no alcanza el estadio IV.'), o('Estadio IV', false, 'Requiere además factores de complejidad como colapso de mordida o pérdida de ≥ 5 dientes.')] },
      { id: 's2', title: 'Grado', prompt: 'Fuma 15 cigarrillos al día. ¿Qué grado corresponde?', options: [o('Grado A', false, 'El tabaquismo de ≥ 10 cigarrillos/día modifica el grado.'), o('Grado B', false, 'El tabaquismo de ≥ 10 cigarrillos/día lleva a grado C.'), o('Grado C', true, 'El consumo de ≥ 10 cigarrillos/día es un modificador hacia grado C.')] },
      { id: 's3', title: 'Abordaje educativo', prompt: '¿Qué elementos forman parte de la primera fase del tratamiento periodontal? (varios)', multiple: true, options: [o('Instrucción de higiene y control de factores de riesgo (consejo antitabaco)', true, 'Paso 1 de la guía de la EFP.'), o('Instrumentación subgingival', true, 'Paso 2.'), o('Cirugía periodontal inmediata en todos los sitios', false, 'Se valora tras la reevaluación.'), o('Reevaluación periodontal', true, 'Determina la necesidad de pasos posteriores.')] },
    ],
    rubric: [{ concept: 'Estadio por CAL', terms: ['estadio iii', 'estadio 3', 'cal', 'pérdida de inserción', 'perdida de insercion'] }, { concept: 'Grado por tabaquismo', terms: ['grado c', 'tabaco', 'fuma', 'cigarrillo'] }, { concept: 'Control del biofilm', terms: ['higiene', 'placa', 'biofilm'] }],
    takeaways: ['Estadio = gravedad y complejidad; grado = progresión y riesgo.', 'Dejar de fumar es parte del tratamiento.'],
    refs: ['tonetti2018', 'caton2018', 'lindhe'],
  },
  {
    id: 'caso-06-pericoronaritis', title: 'Molestia en la zona del «cordal»', difficulty: 4, area: 'Cirugía oral',
    patient: { alias: 'Paciente ficticio «Tomás»', age: 22, sex: 'M' },
    complaint: '«Me duele al fondo de la boca abajo a la izquierda y me cuesta abrir».',
    history: ['Dolor de dos días, se intensifica al masticar.', 'Episodio similar hace seis meses que cedió solo.'],
    medical: ['Sano. ASA I. Sin alergias.'],
    symptoms: ['Dolor localizado.', 'Limitación leve de la apertura.', 'Sin fiebre.'],
    exam: ['38 parcialmente erupcionado, con opérculo gingival eritematoso y edematoso.', 'Apertura bucal 35 mm.', 'Sin tumefacción extraoral, sin adenopatías palpables.', 'Temperatura 36,7 °C.'],
    dentition: 'permanent',
    odontogram: [{ fdi: 38, status: 'erupcion' }, { fdi: 48, status: 'retenido' }],
    studies: [{ title: 'Segmento panorámico izquierdo (sintético)', view: 'panoramic-segment', teeth: [36, 37, 38], findings: [{ fdi: 38, kind: 'impacted' }], description: '38 en posición mesioangular, parcialmente cubierto por hueso en su porción distal. Ápices próximos al conducto alveolar inferior: la relación exacta requeriría valoración adicional.' }],
    differentials: ['Pericoronaritis', 'Caries distal de 37', 'Absceso de origen pulpar', 'Trastorno temporomandibular'],
    steps: [
      { id: 's1', title: 'Diagnóstico', prompt: '¿Diagnóstico más probable?', options: [o('Pericoronaritis aguda de 38', true, 'Inflamación del opérculo de un diente parcialmente erupcionado.'), o('Pulpitis de 37', false, 'Los hallazgos se localizan en el tejido pericoronario de 38.'), o('Absceso periapical de 36', false, 'Sin hallazgos que lo sustenten.')] },
      { id: 's2', title: 'Clasificación', prompt: 'Según Winter, una inclinación del eje del tercer molar hacia el segundo molar se denomina:', options: [o('Vertical', false, 'Eje paralelo al del segundo molar.'), o('Mesioangular', true, 'La corona se inclina hacia mesial.'), o('Distoangular', false, 'Inclinada hacia distal.'), o('Horizontal', false, 'Eje perpendicular.')] },
      { id: 's3', title: 'Signos de alarma', prompt: '¿Qué hallazgos indicarían diseminación y requerirían atención urgente y valoración de antibioterapia? (varios)', multiple: true, options: [o('Fiebre y malestar general', true, 'Signos sistémicos.'), o('Trismo progresivo marcado y disfagia', true, 'Pueden indicar afectación de espacios profundos.'), o('Tumefacción que se extiende al cuello', true, 'Signo de alarma.'), o('Molestia leve localizada', false, 'Compatible con un cuadro localizado.')] },
    ],
    rubric: [{ concept: 'Opérculo inflamado', terms: ['opérculo', 'operculo', 'pericoronar'] }, { concept: 'Signos sistémicos', terms: ['fiebre', 'sistémic', 'sistemic', 'diseminación', 'diseminacion'] }, { concept: 'Valoración radiográfica', terms: ['radiograf', 'panorámica', 'panoramica', 'cbct', 'conducto alveolar', 'nervio'] }],
    takeaways: ['La pericoronaritis recurrente es una indicación frecuente para valorar la exodoncia.', 'Los signos sistémicos cambian la urgencia del manejo.'],
    refs: ['hupp', 'ada2019'],
  },
];

export const caseById = (id: string) => CASES.find((c) => c.id === id);
