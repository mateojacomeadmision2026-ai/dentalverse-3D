import type { QuizQuestion } from '../lib/quiz';

export type Level = 'principiante' | 'intermedio' | 'avanzado';

export interface Lesson {
  id: string;
  title: string;
  minutes: number;
  body: string[];
  keyPoints: string[];
  refs: string[];
}

export interface Module {
  id: string;
  areaId: string;
  title: string;
  description: string;
  level: Level;
  lessons: Lesson[];
  quiz: QuizQuestion[];
  practice?: { label: string; to: string };
}

export interface Area { id: string; title: string; icon: string; color: string; description: string }

export const AREAS: Area[] = [
  { id: 'anatomia', title: 'Anatomía', icon: '🦷', color: '#0a84ff', description: 'Anatomía dental y de cabeza y cuello.' },
  { id: 'histologia', title: 'Histología', icon: '🔬', color: '#bf5af2', description: 'Tejidos dentarios y periodontales.' },
  { id: 'embriologia', title: 'Embriología', icon: '🌱', color: '#30d158', description: 'Odontogénesis y erupción.' },
  { id: 'bioquimica', title: 'Bioquímica', icon: '⚗️', color: '#ff9f0a', description: 'Mineralización, saliva y flúor.' },
  { id: 'fisiologia', title: 'Fisiología', icon: '💓', color: '#ff375f', description: 'Saliva, masticación y sistema estomatognático.' },
  { id: 'microbiologia', title: 'Microbiología', icon: '🦠', color: '#64d2ff', description: 'Biofilm oral y ecología microbiana.' },
  { id: 'farmacologia', title: 'Farmacología', icon: '💊', color: '#5e5ce6', description: 'Anestesia local, analgesia y uso prudente de antibióticos.' },
  { id: 'materiales', title: 'Materiales dentales', icon: '🧪', color: '#ac8e68', description: 'Resinas, adhesión, ionómeros y amalgama.' },
  { id: 'patologia', title: 'Patología', icon: '🩺', color: '#ff453a', description: 'Caries y lesiones dentarias no cariosas.' },
  { id: 'semiologia', title: 'Semiología', icon: '📋', color: '#32d74b', description: 'Historia clínica, exploración y registro.' },
  { id: 'clinicas', title: 'Especialidades clínicas', icon: '🏥', color: '#0fb5ae', description: 'Endodoncia, periodoncia y más.' },
];

const q = (id: string, prompt: string, options: string[], answer: number, explanation: string): QuizQuestion => ({ id, prompt, options, answer, explanation });

export const MODULES: Module[] = [
  {
    id: 'anatomia-fundamentos', areaId: 'anatomia', level: 'principiante',
    title: 'Fundamentos de anatomía dental',
    description: 'Estructuras de la boca, denticiones, numeración FDI y terminología de caras dentarias.',
    practice: { label: 'Explorar el atlas 3D', to: '/atlas' },
    lessons: [
      {
        id: 'cavidad-oral', title: 'La cavidad oral y el diente', minutes: 8, refs: ['wheeler', 'netter'],
        body: [
          'La cavidad oral se extiende desde los labios hasta el istmo de las fauces. Se divide en vestíbulo (entre labios/mejillas y arcadas dentarias) y cavidad oral propiamente dicha (por dentro de las arcadas).',
          'Cada diente tiene una corona y una o varias raíces. La corona anatómica está recubierta por esmalte; la raíz, por cemento. El límite entre ambos es la unión amelocementaria (línea cervical).',
          'En el interior se encuentra la dentina, que forma la mayor parte del diente, y la pulpa, un tejido conectivo con vasos y nervios que ocupa la cámara pulpar y los conductos radiculares.',
          'El diente se mantiene en el alveolo gracias al periodonto de inserción: cemento, ligamento periodontal y hueso alveolar. La encía forma parte del periodonto de protección.',
        ],
        keyPoints: ['Corona = esmalte; raíz = cemento.', 'Dentina: principal tejido del diente.', 'Periodonto: encía, ligamento, cemento y hueso alveolar.'],
      },
      {
        id: 'denticiones', title: 'Denticiones y numeración FDI', minutes: 10, refs: ['iso3950', 'ada-eruption'],
        body: [
          'La dentición temporal (decidua) tiene 20 dientes: por hemiarcada, dos incisivos, un canino y dos molares. La permanente tiene 32: dos incisivos, un canino, dos premolares y tres molares por hemiarcada.',
          'El sistema FDI (ISO 3950) usa dos dígitos. El primero indica el cuadrante: 1 superior derecho, 2 superior izquierdo, 3 inferior izquierdo y 4 inferior derecho en la dentición permanente; 5 a 8 en la temporal, en el mismo orden. El segundo indica la posición desde la línea media (1 a 8, o 1 a 5).',
          'Ejemplos: 11 es el incisivo central superior derecho permanente; 36, el primer molar inferior izquierdo; 85, el segundo molar temporal inferior derecho. Se lee "uno-uno", "tres-seis", no "once" ni "treinta y seis".',
          'Derecha e izquierda se refieren siempre al paciente. Por eso, en un odontograma visto de frente, el cuadrante 1 aparece a la izquierda del observador.',
          'Durante la dentición mixta (aprox. 6–12 años) coexisten dientes temporales y permanentes.',
        ],
        keyPoints: ['20 temporales, 32 permanentes.', 'Cuadrantes 1–4 permanentes, 5–8 temporales.', 'Lado del paciente, no del observador.'],
      },
      {
        id: 'caras', title: 'Caras dentarias y terminología', minutes: 7, refs: ['wheeler'],
        body: [
          'Vestibular es la cara que mira al vestíbulo (labial en anteriores, bucal en posteriores). Lingual mira a la lengua; en la arcada superior se denomina palatina.',
          'Mesial es la cara proximal más cercana a la línea media siguiendo la arcada; distal, la más alejada.',
          'Oclusal es la cara masticatoria de premolares y molares; en incisivos y caninos se habla de borde incisal.',
          'Los tercios (cervical, medio y oclusal/incisal; mesial, medio y distal) permiten localizar con precisión cualquier hallazgo.',
        ],
        keyPoints: ['Palatina = lingual en la arcada superior.', 'Mesial hacia la línea media.', 'Incisal en anteriores, oclusal en posteriores.'],
      },
    ],
    quiz: [
      q('af1', '¿Qué diente corresponde al número FDI 36?', ['Canino superior izquierdo', 'Primer molar inferior izquierdo', 'Primer molar superior derecho', 'Segundo premolar inferior derecho'], 1, 'Cuadrante 3 = inferior izquierdo; posición 6 = primer molar.'),
      q('af2', '¿Cuántos dientes tiene la dentición temporal completa?', ['16', '20', '24', '32'], 1, 'Diez por arcada: dos incisivos, un canino y dos molares por hemiarcada.'),
      q('af3', 'La cara lingual de un diente superior se denomina:', ['Vestibular', 'Mesial', 'Palatina', 'Distal'], 2, 'En la arcada superior la cara que mira al paladar es la palatina.'),
      q('af4', '¿Qué tejido recubre la raíz?', ['Esmalte', 'Cemento', 'Encía', 'Pulpa'], 1, 'El cemento recubre la dentina radicular y ancla las fibras del ligamento periodontal.'),
      q('af5', 'El diente 85 es:', ['Segundo molar temporal inferior derecho', 'Segundo premolar inferior derecho', 'Segundo molar temporal superior derecho', 'Canino temporal inferior izquierdo'], 0, 'Cuadrante 8 = temporal inferior derecho; posición 5 = segundo molar temporal.'),
    ],
  },
  {
    id: 'anatomia-permanente', areaId: 'anatomia', level: 'intermedio',
    title: 'Anatomía de la dentición permanente',
    description: 'Rasgos de identificación de incisivos, caninos, premolares y molares, con anatomía radicular.',
    practice: { label: 'Comparar dientes en el atlas', to: '/atlas' },
    lessons: [
      {
        id: 'anteriores', title: 'Incisivos y caninos', minutes: 12, refs: ['wheeler'],
        body: [
          'El incisivo central superior es el más ancho mesiodistalmente de los anteriores (≈8,5 mm). Su ángulo mesioincisal es casi recto y el distoincisal, más redondeado, lo que permite diferenciar derecho de izquierdo.',
          'El incisivo lateral superior es el diente anterior más variable: puede presentar forma conoide, agenesia o dens invaginatus.',
          'Los incisivos inferiores son los dientes más pequeños de la dentición permanente; sus raíces son aplanadas mesiodistalmente y pueden alojar dos conductos (vestibular y lingual).',
          'El canino superior posee la raíz más larga de la boca (≈17 mm). Su cúspide tiene una vertiente mesial más corta que la distal. Es fundamental en la guía canina.',
        ],
        keyPoints: ['Central superior: ángulo mesioincisal recto.', 'Lateral superior: gran variabilidad.', 'Canino superior: raíz más larga.'],
      },
      {
        id: 'premolares', title: 'Premolares', minutes: 10, refs: ['wheeler', 'cohen'],
        body: [
          'El primer premolar superior presenta dos cúspides (la vestibular más alta) y, con mayor frecuencia, dos raíces (vestibular y palatina) con dos conductos. Muestra una depresión mesial en la corona.',
          'El segundo premolar superior tiene cúspides de altura similar y suele tener una raíz; puede presentar uno o dos conductos.',
          'El primer premolar inferior tiene una cúspide vestibular dominante y una lingual muy pequeña. El segundo premolar inferior aparece en forma tricuspídea (surcos en Y) o bicuspídea.',
        ],
        keyPoints: ['14/24: dos raíces habitualmente.', '34/44: cúspide lingual rudimentaria.', '35/45: forma de tres cúspides frecuente.'],
      },
      {
        id: 'molares', title: 'Molares', minutes: 14, refs: ['wheeler', 'cohen'],
        body: [
          'El primer molar superior tiene cuatro cúspides principales (la mesiopalatina es la mayor) y a menudo un tubérculo de Carabelli. Tiene tres raíces: mesiovestibular, distovestibular y palatina. La raíz mesiovestibular aloja con frecuencia un segundo conducto (MB2).',
          'El primer molar inferior tiene cinco cúspides (tres vestibulares, dos linguales) y dos raíces, mesial y distal. Suele presentar tres conductos; puede aparecer una raíz distolingual adicional (radix entomolaris).',
          'Los segundos molares son más pequeños, con raíces más próximas. En el segundo molar inferior puede observarse un conducto en forma de C.',
          'La furca es la zona donde se dividen las raíces; su exposición por pérdida ósea tiene relevancia periodontal.',
        ],
        keyPoints: ['16/26: tres raíces, MB2 frecuente.', '36/46: cinco cúspides, dos raíces.', 'Furca: zona interradicular.'],
      },
    ],
    quiz: [
      q('ap1', '¿Qué diente permanente tiene la raíz más larga?', ['Incisivo central superior', 'Canino superior', 'Primer molar inferior', 'Primer premolar superior'], 1, 'La raíz del canino superior mide en promedio unos 17 mm.'),
      q('ap2', 'El tubérculo de Carabelli suele localizarse en:', ['La cara vestibular del 36', 'La cara palatina de la cúspide mesiopalatina del 16/26', 'El cíngulo del 11', 'La cara distal del 13'], 1, 'Es un rasgo de la cara palatina de la cúspide mesiopalatina del primer molar superior.'),
      q('ap3', '¿Cuántas raíces suele tener el primer premolar superior?', ['Una', 'Dos', 'Tres', 'Cuatro'], 1, 'Habitualmente una vestibular y una palatina.'),
      q('ap4', 'El primer molar inferior suele tener:', ['3 cúspides y 3 raíces', '4 cúspides y 3 raíces', '5 cúspides y 2 raíces', '5 cúspides y 3 raíces'], 2, 'Tres cúspides vestibulares, dos linguales; raíces mesial y distal.'),
      q('ap5', '¿Qué es el MB2?', ['Un segundo conducto en la raíz mesiovestibular de molares superiores', 'Una cúspide supernumeraria', 'Una variante del canino inferior', 'Un tipo de fractura'], 0, 'El segundo conducto mesiovestibular es frecuente en el primer molar superior.'),
    ],
  },
  {
    id: 'histologia-duros', areaId: 'histologia', level: 'principiante',
    title: 'Tejidos duros y pulpa',
    description: 'Esmalte, dentina, cemento y pulpa: composición, estructura y función.',
    practice: { label: 'Abrir el laboratorio de histología', to: '/laboratorio/histologia' },
    lessons: [
      {
        id: 'esmalte', title: 'Esmalte', minutes: 10, refs: ['tencate'],
        body: [
          'El esmalte es el tejido más mineralizado del cuerpo: alrededor de 96 % de mineral (hidroxiapatita carbonatada) en peso. Es acelular y no se regenera, porque los ameloblastos que lo forman desaparecen tras la erupción.',
          'Su unidad estructural es el prisma (varilla) del esmalte, que se extiende desde la unión amelodentinaria hasta la superficie. En corte transversal muestra un patrón en "ojo de cerradura".',
          'Las estrías de Retzius reflejan el crecimiento incremental; donde alcanzan la superficie forman las periquimatías. La línea neonatal es una estría acentuada asociada al nacimiento.',
        ],
        keyPoints: ['~96 % mineral.', 'Acelular: no se regenera.', 'Prismas, estrías de Retzius, línea neonatal.'],
      },
      {
        id: 'dentina', title: 'Dentina y complejo dentinopulpar', minutes: 12, refs: ['tencate', 'cohen'],
        body: [
          'La dentina contiene aproximadamente 70 % de mineral en peso, 20 % de matriz orgánica (sobre todo colágeno tipo I) y 10 % de agua. Es más elástica que el esmalte y le da soporte.',
          'Está atravesada por túbulos dentinarios que alojan las prolongaciones de los odontoblastos. Los túbulos son más numerosos y anchos cerca de la pulpa, lo que explica la mayor permeabilidad de la dentina profunda.',
          'Se distinguen dentina primaria, secundaria (fisiológica, tras completarse la raíz) y terciaria (reaccional o reparativa, en respuesta a estímulos como la caries).',
          'Dentina y pulpa funcionan como una unidad: el complejo dentinopulpar. La teoría hidrodinámica explica la sensibilidad dentinaria por el movimiento de fluido en los túbulos.',
        ],
        keyPoints: ['~70 % mineral.', 'Túbulos con prolongaciones odontoblásticas.', 'Dentina terciaria como respuesta defensiva.'],
      },
      {
        id: 'cemento-pulpa', title: 'Cemento y pulpa', minutes: 10, refs: ['tencate'],
        body: [
          'El cemento cubre la raíz y ancla las fibras de Sharpey del ligamento periodontal. El cemento acelular (de fibras extrínsecas) predomina en el tercio cervical; el celular, con cementocitos en lagunas, en el tercio apical y las furcas.',
          'La pulpa es tejido conectivo laxo. Desde la periferia se describen: capa de odontoblastos, zona pobre en células (de Weil), zona rica en células y núcleo pulpar con vasos y nervios.',
          'Con la edad disminuye el volumen pulpar por depósito de dentina secundaria y pueden aparecer calcificaciones.',
        ],
        keyPoints: ['Cemento acelular cervical; celular apical.', 'Capas pulpares: odontoblastos, Weil, zona rica en células, núcleo.'],
      },
    ],
    quiz: [
      q('hd1', '¿Cuál es el tejido más mineralizado del cuerpo humano?', ['Hueso cortical', 'Dentina', 'Esmalte', 'Cemento'], 2, 'El esmalte tiene alrededor de 96 % de mineral en peso.'),
      q('hd2', '¿Qué alojan los túbulos dentinarios?', ['Ameloblastos', 'Prolongaciones odontoblásticas', 'Cementocitos', 'Fibras de Sharpey'], 1, 'Contienen las prolongaciones de los odontoblastos y fluido dentinario.'),
      q('hd3', 'La zona pobre en células de la pulpa se conoce como:', ['Zona de Weil', 'Capa de Tomes', 'Línea de Owen', 'Estría de Retzius'], 0, 'Se sitúa por debajo de la capa odontoblástica.'),
      q('hd4', 'La dentina terciaria se forma:', ['Antes de la erupción', 'Como respuesta a estímulos como caries o desgaste', 'Solo en dientes temporales', 'En el cemento'], 1, 'Puede ser reaccional (odontoblastos originales) o reparativa (células de reemplazo).'),
      q('hd5', 'El cemento celular predomina en:', ['El tercio cervical', 'La corona', 'El tercio apical y furcas', 'La unión amelodentinaria'], 2, 'El cemento acelular predomina cervicalmente.'),
    ],
  },
  {
    id: 'histologia-periodonto', areaId: 'histologia', level: 'intermedio',
    title: 'Histología del periodonto',
    description: 'Ligamento periodontal, encía y hueso alveolar.',
    practice: { label: 'Estudiar el periodonto al microscopio', to: '/laboratorio/histologia' },
    lessons: [
      {
        id: 'ligamento', title: 'Ligamento periodontal', minutes: 9, refs: ['tencate', 'lindhe'],
        body: [
          'El ligamento periodontal es un tejido conectivo denso de unos 0,15–0,38 mm de espesor que une el cemento con el hueso alveolar.',
          'Sus fibras principales se agrupan en: de la cresta alveolar, horizontales, oblicuas (las más numerosas, resisten las fuerzas axiales), apicales e interradiculares.',
          'Contiene fibroblastos, restos epiteliales de Malassez, células madre, vasos y mecanorreceptores que aportan propiocepción durante la masticación.',
        ],
        keyPoints: ['Espesor ~0,2 mm.', 'Fibras oblicuas: las más numerosas.', 'Restos de Malassez.'],
      },
      {
        id: 'encia-hueso', title: 'Encía y hueso alveolar', minutes: 10, refs: ['lindhe', 'tencate'],
        body: [
          'La encía se divide en marginal (libre), insertada y papilar. La encía insertada está unida firmemente al hueso y al cemento; se separa de la mucosa alveolar por la unión mucogingival.',
          'El epitelio de unión se adhiere al diente mediante hemidesmosomas y una lámina basal interna. El surco gingival sano tiene una profundidad de sondaje de aproximadamente 1–3 mm.',
          'El hueso alveolar propiamente dicho (lámina dura en la radiografía) es hueso fasciculado donde se insertan las fibras de Sharpey. Depende de la presencia del diente: tras una extracción se reabsorbe.',
        ],
        keyPoints: ['Encía marginal, insertada y papilar.', 'Surco sano 1–3 mm.', 'Lámina dura = hueso alveolar propiamente dicho.'],
      },
    ],
    quiz: [
      q('hp1', '¿Qué grupo de fibras del ligamento periodontal es el más numeroso?', ['Crestales', 'Horizontales', 'Oblicuas', 'Apicales'], 2, 'Las fibras oblicuas transforman las fuerzas oclusales en tensión sobre el hueso.'),
      q('hp2', 'La unión mucogingival separa:', ['Encía libre y encía insertada', 'Encía insertada y mucosa alveolar', 'Esmalte y cemento', 'Hueso cortical y esponjoso'], 1, 'Es el límite entre la encía queratinizada insertada y la mucosa alveolar.'),
      q('hp3', 'En una radiografía, el hueso alveolar propiamente dicho se observa como:', ['Lámina dura', 'Espacio del ligamento', 'Conducto radicular', 'Esmalte'], 0, 'Es una línea radiopaca que rodea la raíz.'),
      q('hp4', 'Los restos epiteliales de Malassez derivan de:', ['El órgano del esmalte reducido', 'La vaina radicular de Hertwig', 'Los odontoblastos', 'La papila dental'], 1, 'Son remanentes de la vaina epitelial de Hertwig en el ligamento.'),
    ],
  },
  {
    id: 'embriologia-odontogenesis', areaId: 'embriologia', level: 'intermedio',
    title: 'Odontogénesis y erupción',
    description: 'Etapas del desarrollo dentario, formación radicular y erupción.',
    lessons: [
      {
        id: 'etapas', title: 'Etapas del desarrollo dentario', minutes: 12, refs: ['tencate'],
        body: [
          'El desarrollo dentario resulta de interacciones epitelio-mesénquima entre el epitelio oral (ectodermo) y el ectomesénquima derivado de la cresta neural.',
          'Etapas clásicas: lámina dental, brote, casquete y campana. En el casquete se distinguen el órgano del esmalte, la papila dental y el folículo (saco) dental.',
          'En la campana el epitelio interno del esmalte se diferencia en ameloblastos y las células periféricas de la papila en odontoblastos. La dentina se forma antes que el esmalte (inducción recíproca).',
          'Derivados: el órgano del esmalte forma el esmalte; la papila forma dentina y pulpa; el folículo forma cemento, ligamento periodontal y hueso alveolar.',
        ],
        keyPoints: ['Lámina → brote → casquete → campana.', 'Papila: dentina y pulpa.', 'Folículo: cemento, ligamento y hueso.'],
      },
      {
        id: 'raiz-erupcion', title: 'Formación radicular y erupción', minutes: 9, refs: ['tencate', 'ada-eruption'],
        body: [
          'La vaina epitelial radicular de Hertwig, formada por los epitelios interno y externo del esmalte, determina la forma y el número de raíces e induce la diferenciación de odontoblastos radiculares.',
          'La erupción es el movimiento del diente desde su cripta hasta la oclusión. Requiere la actividad del folículo dental, que coordina la reabsorción ósea en la vía de erupción.',
          'La raíz completa su formación aproximadamente 2–3 años después de la erupción en los dientes permanentes; durante ese periodo el ápice está abierto.',
        ],
        keyPoints: ['Vaina de Hertwig: forma radicular.', 'Folículo: imprescindible para la erupción.', 'Ápice abierto tras la erupción.'],
      },
    ],
    quiz: [
      q('em1', '¿Qué estructura embrionaria origina la dentina y la pulpa?', ['Órgano del esmalte', 'Papila dental', 'Folículo dental', 'Lámina dental'], 1, 'Las células periféricas de la papila se diferencian en odontoblastos.'),
      q('em2', '¿Qué estructura determina el número y forma de las raíces?', ['Vaina radicular de Hertwig', 'Estrías de Retzius', 'Retículo estrellado', 'Unión amelodentinaria'], 0, 'La vaina epitelial de Hertwig guía la morfogénesis radicular.'),
      q('em3', 'El cemento, el ligamento periodontal y el hueso alveolar derivan de:', ['La papila dental', 'El folículo dental', 'El epitelio interno del esmalte', 'El retículo estrellado'], 1, 'El folículo (saco) dental origina el periodonto de inserción.'),
      q('em4', '¿Qué tejido duro se forma primero en la etapa de campana?', ['Esmalte', 'Dentina', 'Cemento', 'Hueso'], 1, 'Los ameloblastos requieren la dentina inicial para comenzar la secreción de esmalte.'),
    ],
  },
  {
    id: 'bioquimica-mineral', areaId: 'bioquimica', level: 'intermedio',
    title: 'Desmineralización, remineralización y flúor',
    description: 'Química de la hidroxiapatita, pH crítico y mecanismos del flúor.',
    lessons: [
      {
        id: 'hidroxiapatita', title: 'Hidroxiapatita y pH crítico', minutes: 10, refs: ['pitts2017', 'tencate'],
        body: [
          'El mineral dentario es una hidroxiapatita carbonatada, Ca10(PO4)6(OH)2 con sustituciones. Los carbonatos y el magnesio la hacen más soluble que la hidroxiapatita pura.',
          'Cuando las bacterias fermentan azúcares, el pH del biofilm desciende. Por debajo del pH crítico (aproximadamente 5,5 para el esmalte; mayor para la dentina) la fase acuosa queda subsaturada y se disuelve mineral.',
          'Cuando el pH se recupera gracias a la saliva (bicarbonato, fosfatos), el mineral puede volver a depositarse: remineralización. La caries resulta del predominio sostenido de la desmineralización.',
        ],
        keyPoints: ['pH crítico del esmalte ≈ 5,5.', 'La dentina es más susceptible.', 'Balance desmineralización/remineralización.'],
      },
      {
        id: 'fluor', title: 'Mecanismos del flúor', minutes: 8, refs: ['pitts2017'],
        body: [
          'El principal efecto preventivo del flúor es tópico: presente en la fase acuosa en bajas concentraciones, reduce la desmineralización y favorece la remineralización con formación de fluorapatita, menos soluble (pH crítico ≈ 4,5).',
          'Los depósitos de fluoruro de calcio sobre el esmalte actúan como reservorio que libera flúor cuando baja el pH.',
          'La exposición excesiva durante la formación del esmalte puede producir fluorosis dental; por eso las recomendaciones de dosis de pasta dental dependen de la edad.',
        ],
        keyPoints: ['Efecto principalmente tópico.', 'Fluorapatita: pH crítico ≈ 4,5.', 'Fluorosis por exceso durante la amelogénesis.'],
      },
    ],
    quiz: [
      q('bq1', 'El pH crítico aproximado del esmalte es:', ['7,4', '6,8', '5,5', '3,0'], 2, 'Por debajo de ~5,5 el medio está subsaturado respecto a la hidroxiapatita del esmalte.'),
      q('bq2', 'El efecto preventivo principal del flúor frente a la caries es:', ['Sistémico pre-eruptivo', 'Tópico, en la fase acuosa', 'Bactericida total', 'Aumentar el flujo salival'], 1, 'Su presencia constante en bajas concentraciones en boca es lo más relevante.'),
      q('bq3', '¿Qué componente salival aporta capacidad tampón principal?', ['Amilasa', 'Bicarbonato', 'Mucinas', 'Lisozima'], 1, 'El sistema bicarbonato es el principal tampón, sobre todo con flujo estimulado.'),
      q('bq4', 'La fluorosis dental se produce por exceso de flúor:', ['Después de los 20 años', 'Durante la formación del esmalte', 'En la pulpa adulta', 'Solo en dientes temporales'], 1, 'Afecta a los ameloblastos durante la amelogénesis.'),
    ],
  },
  {
    id: 'fisiologia-saliva', areaId: 'fisiologia', level: 'principiante',
    title: 'Saliva y masticación',
    description: 'Glándulas salivales, funciones de la saliva y fisiología de la masticación.',
    lessons: [
      {
        id: 'saliva', title: 'Glándulas y funciones de la saliva', minutes: 9, refs: ['netter', 'pitts2017'],
        body: [
          'Las glándulas salivales mayores son la parótida (secreción serosa, conducto de Stensen que desemboca frente al segundo molar superior), la submandibular (mixta, predominio seroso; conducto de Wharton) y la sublingual (mixta, predominio mucoso).',
          'Un adulto produce aproximadamente 0,5 a 1,5 litros de saliva al día. En reposo, la submandibular aporta la mayor proporción; con estimulación, aumenta notablemente la contribución parotídea.',
          'Funciones: lubricación, tampón, limpieza, remineralización, defensa antimicrobiana (lisozima, lactoferrina, IgA secretora), digestión inicial (amilasa) y gusto.',
          'La hiposalivación (por fármacos, radioterapia o síndrome de Sjögren, entre otras causas) aumenta el riesgo de caries y candidiasis.',
        ],
        keyPoints: ['Parótida serosa; sublingual mucosa.', '0,5–1,5 L/día.', 'Hiposalivación = mayor riesgo de caries.'],
      },
      {
        id: 'masticacion', title: 'Masticación y ATM', minutes: 9, refs: ['okeson', 'netter'],
        body: [
          'Los músculos elevadores de la mandíbula son masetero, temporal y pterigoideo medial. El pterigoideo lateral participa en la protrusión, la apertura y los movimientos laterales.',
          'La articulación temporomandibular es bilateral y ginglimoartrodial: combina rotación (compartimento inferior) y traslación (compartimento superior), separados por el disco articular.',
          'Todos los músculos de la masticación están inervados por la rama mandibular (V3) del nervio trigémino.',
        ],
        keyPoints: ['Elevadores: masetero, temporal, pterigoideo medial.', 'ATM: rotación + traslación.', 'Inervación: V3.'],
      },
    ],
    quiz: [
      q('fs1', '¿Qué glándula produce una secreción exclusivamente serosa?', ['Sublingual', 'Submandibular', 'Parótida', 'Glándulas palatinas'], 2, 'La parótida es serosa pura en adultos.'),
      q('fs2', 'El conducto de Stensen desemboca:', ['En el suelo de la boca', 'Frente al segundo molar superior', 'En la carúncula sublingual', 'En el paladar blando'], 1, 'Se abre en la papila parotídea de la mucosa yugal.'),
      q('fs3', '¿Qué nervio inerva los músculos masticadores?', ['Facial (VII)', 'Glosofaríngeo (IX)', 'Rama mandibular del trigémino (V3)', 'Hipogloso (XII)'], 2, 'V3 aporta la inervación motora a los músculos de la masticación.'),
      q('fs4', '¿Cuál NO es un músculo elevador mandibular?', ['Masetero', 'Temporal', 'Pterigoideo medial', 'Digástrico'], 3, 'El digástrico es depresor.'),
    ],
  },
  {
    id: 'microbiologia-biofilm', areaId: 'microbiologia', level: 'principiante',
    title: 'Biofilm dental y ecología oral',
    description: 'Formación del biofilm, hipótesis ecológica y complejos bacterianos.',
    lessons: [
      {
        id: 'biofilm', title: 'Formación del biofilm', minutes: 9, refs: ['marsh2003', 'pitts2017'],
        body: [
          'El biofilm dental es una comunidad microbiana estructurada, embebida en una matriz extracelular y adherida a la película adquirida (proteínas salivales adsorbidas al esmalte).',
          'Los colonizadores tempranos (principalmente estreptococos) se adhieren a la película; luego se coagregan otras especies. Fusobacterium nucleatum actúa como puente entre colonizadores tempranos y tardíos.',
          'Según la hipótesis ecológica de la placa (Marsh), las enfermedades surgen cuando cambios ambientales —como la ingesta frecuente de azúcares o la inflamación— seleccionan especies que alteran el equilibrio (disbiosis).',
        ],
        keyPoints: ['Película adquirida → colonizadores tempranos → maduración.', 'F. nucleatum como puente.', 'Hipótesis ecológica: disbiosis.'],
      },
      {
        id: 'complejos', title: 'Caries, periodontitis y complejos bacterianos', minutes: 8, refs: ['socransky1998', 'marsh2003'],
        body: [
          'En caries, especies acidogénicas y acidúricas como Streptococcus mutans, lactobacilos y otras se ven favorecidas por el bajo pH, aunque la caries no se atribuye a una sola especie.',
          'Socransky describió complejos subgingivales. El complejo rojo (Porphyromonas gingivalis, Tannerella forsythia y Treponema denticola) se asocia con profundidades de sondaje mayores y sangrado.',
          'En la periodontitis, la respuesta inflamatoria del huésped es determinante en la destrucción de tejidos.',
        ],
        keyPoints: ['Caries: comunidad acidogénica, no una especie única.', 'Complejo rojo: P. gingivalis, T. forsythia, T. denticola.'],
      },
    ],
    quiz: [
      q('mb1', '¿Qué especie actúa como puente de coagregación en el biofilm?', ['Fusobacterium nucleatum', 'Candida albicans', 'Lactobacillus casei', 'Escherichia coli'], 0, 'Se coagrega con colonizadores tempranos y tardíos.'),
      q('mb2', '¿Cuál pertenece al complejo rojo de Socransky?', ['Streptococcus sanguinis', 'Porphyromonas gingivalis', 'Actinomyces naeslundii', 'Veillonella parvula'], 1, 'Junto con T. forsythia y T. denticola.'),
      q('mb3', 'La hipótesis ecológica de la placa propone que la enfermedad surge por:', ['Infección exógena por un patógeno único', 'Cambios ambientales que generan disbiosis', 'Ausencia total de bacterias', 'Mutaciones del esmalte'], 1, 'El ambiente selecciona y enriquece especies asociadas a enfermedad.'),
      q('mb4', 'La película adquirida está formada principalmente por:', ['Bacterias', 'Proteínas salivales adsorbidas', 'Restos de alimentos', 'Cálculo'], 1, 'Es una capa acelular sobre la que se adhieren las primeras bacterias.'),
    ],
  },
  {
    id: 'farmacologia-anestesia', areaId: 'farmacologia', level: 'avanzado',
    title: 'Anestesia local, analgesia y antibióticos',
    description: 'Principios farmacológicos generales con fines educativos.',
    lessons: [
      {
        id: 'anestesicos', title: 'Anestésicos locales', minutes: 12, refs: ['malamed'],
        body: [
          'Los anestésicos locales bloquean los canales de sodio dependientes de voltaje e impiden la conducción del impulso nervioso. Se clasifican en ésteres y amidas; en odontología predominan las amidas (lidocaína, articaína, mepivacaína, prilocaína, bupivacaína).',
          'La articaína es una amida con un anillo tiofeno y un grupo éster, que permite su hidrólisis por esterasas plasmáticas.',
          'Los vasoconstrictores (p. ej., epinefrina) prolongan la duración, reducen la toxicidad sistémica y mejoran la hemostasia. Su uso requiere valorar la condición médica del paciente.',
          'Las dosis máximas dependen del fármaco, del peso y de la condición del paciente; deben consultarse siempre en fuentes oficiales actualizadas. Este contenido es educativo y no constituye una pauta de administración.',
        ],
        keyPoints: ['Bloqueo de canales de Na⁺.', 'Amidas predominan en odontología.', 'Vasoconstrictor: duración y hemostasia.'],
      },
      {
        id: 'antibioticos', title: 'Analgesia y uso prudente de antibióticos', minutes: 10, refs: ['ada2019', 'cohen'],
        body: [
          'El dolor de origen pulpar se resuelve principalmente con tratamiento local (eliminación de la causa). Los analgésicos son complementarios.',
          'La guía de la ADA (2019) recomienda no prescribir antibióticos en pacientes inmunocompetentes con pulpitis irreversible sintomática o periodontitis apical sintomática, ni en el absceso apical agudo localizado sin compromiso sistémico cuando el tratamiento definitivo es posible.',
          'Los antibióticos se reservan para infecciones con diseminación o signos sistémicos (fiebre, malestar, linfadenopatía, trismo) y situaciones específicas, por la amenaza de la resistencia antimicrobiana.',
        ],
        keyPoints: ['Tratar la causa local.', 'Pulpitis irreversible: no antibióticos.', 'Signos sistémicos: valorar antibioterapia.'],
      },
    ],
    quiz: [
      q('fa1', 'El mecanismo de acción de los anestésicos locales es:', ['Bloqueo de canales de sodio', 'Agonismo opioide', 'Inhibición de la COX', 'Bloqueo de receptores H1'], 0, 'Impiden la despolarización de la membrana neuronal.'),
      q('fa2', '¿Qué característica distingue a la articaína?', ['Es un éster puro', 'Es una amida con anillo tiofeno y grupo éster', 'No contiene grupo amida', 'Es un opioide'], 1, 'Su grupo éster permite la hidrólisis plasmática.'),
      q('fa3', 'Ante una pulpitis irreversible sintomática en un paciente sano, la evidencia recomienda:', ['Antibióticos de amplio espectro', 'Tratamiento local definitivo y analgesia, sin antibióticos', 'Solo enjuagues', 'Esperar sin tratamiento'], 1, 'Los antibióticos no reducen el dolor pulpar ni sustituyen el tratamiento local.'),
      q('fa4', '¿Cuál es una función del vasoconstrictor en la solución anestésica?', ['Aumentar la toxicidad', 'Acortar la duración', 'Prolongar la duración del efecto', 'Producir analgesia sistémica'], 2, 'Retrasa la absorción, prolonga el efecto y reduce el pico plasmático.'),
    ],
  },
  {
    id: 'materiales-restauradores', areaId: 'materiales', level: 'intermedio',
    title: 'Materiales restauradores y adhesión',
    description: 'Resinas compuestas, sistemas adhesivos, ionómeros de vidrio y amalgama.',
    lessons: [
      {
        id: 'resinas', title: 'Resinas compuestas', minutes: 10, refs: ['craig', 'sturdevant'],
        body: [
          'Las resinas compuestas tienen una matriz orgánica (monómeros como Bis-GMA, UDMA, TEGDMA), relleno inorgánico y un agente de acoplamiento (silano) que une ambos.',
          'La polimerización produce contracción volumétrica que genera tensiones en la interfase. Técnicas incrementales, adecuado factor C y fotopolimerización correcta ayudan a controlarla.',
          'Se clasifican por el tamaño del relleno: macrorrelleno, microrrelleno, híbridas, microhíbridas y nanorrelleno, con diferencias de pulido y resistencia.',
        ],
        keyPoints: ['Matriz + relleno + silano.', 'Contracción de polimerización.', 'Factor C.'],
      },
      {
        id: 'adhesion', title: 'Adhesión, ionómeros y amalgama', minutes: 11, refs: ['craig', 'sturdevant'],
        body: [
          'La adhesión al esmalte se basa en el grabado ácido (ácido fosfórico), que crea microrretenciones. En dentina, los adhesivos forman la capa híbrida (Nakabayashi): resina infiltrada en el colágeno desmineralizado.',
          'Los sistemas pueden ser de grabado total (etch-and-rinse), autograbantes o universales.',
          'El ionómero de vidrio se une químicamente al diente por quelación del calcio y libera flúor; es útil en pacientes de alto riesgo y en lesiones cervicales.',
          'La amalgama es una aleación con mercurio. El Convenio de Minamata promueve la reducción progresiva de su uso.',
        ],
        keyPoints: ['Capa híbrida en dentina.', 'Ionómero: unión química y liberación de flúor.', 'Minamata: reducción de la amalgama.'],
      },
    ],
    quiz: [
      q('mt1', '¿Qué función cumple el silano en una resina compuesta?', ['Iniciar la polimerización', 'Unir el relleno inorgánico a la matriz', 'Dar color', 'Liberar flúor'], 1, 'Es el agente de acoplamiento entre fases.'),
      q('mt2', 'La capa híbrida se forma en:', ['El esmalte', 'La dentina', 'El cemento', 'La pulpa'], 1, 'Por infiltración de monómeros en la red de colágeno desmineralizada.'),
      q('mt3', '¿Qué material se adhiere químicamente y libera flúor?', ['Amalgama', 'Ionómero de vidrio', 'Resina de microrrelleno', 'Oro colado'], 1, 'Se une por reacción con el calcio de la estructura dentaria.'),
      q('mt4', 'El factor C se relaciona con:', ['El color de la resina', 'La proporción de superficies adheridas frente a libres', 'El tamaño del relleno', 'La dureza del esmalte'], 1, 'Un factor C alto aumenta las tensiones de contracción.'),
    ],
  },
  {
    id: 'patologia-caries', areaId: 'patologia', level: 'principiante',
    title: 'Caries y lesiones no cariosas',
    description: 'Etiología de la caries, sistema ICDAS y desgaste dentario.',
    practice: { label: 'Registrar lesiones en el odontograma', to: '/odontograma' },
    lessons: [
      {
        id: 'caries', title: 'La caries como enfermedad', minutes: 11, refs: ['pitts2017', 'icdas'],
        body: [
          'La caries dental es una enfermedad dinámica, mediada por el biofilm y modulada por la dieta (azúcares fermentables), que produce una pérdida neta de mineral de los tejidos duros.',
          'La lesión es la manifestación de la enfermedad. Las lesiones iniciales (mancha blanca) pueden detenerse o remineralizarse si se controla el biofilm y se usa flúor.',
          'ICDAS describe códigos de 0 (sano) a 6 (cavidad extensa con dentina visible): 1–2 cambios visibles en esmalte, 3 microcavidad, 4 sombra oscura de dentina, 5 cavidad con dentina visible.',
          'Es importante valorar la actividad de la lesión (activa o detenida) y el riesgo de caries del paciente para decidir un manejo no invasivo, mínimamente invasivo o restaurador.',
        ],
        keyPoints: ['Enfermedad mediada por biofilm y azúcares.', 'ICDAS 0–6.', 'Actividad y riesgo guían el manejo.'],
      },
      {
        id: 'no-cariosas', title: 'Lesiones no cariosas', minutes: 7, refs: ['neville', 'sturdevant'],
        body: [
          'Erosión: pérdida química de tejido por ácidos no bacterianos (dieta, reflujo gastroesofágico, vómitos).',
          'Atrición: desgaste por contacto diente-diente (p. ej., bruxismo). Abrasión: desgaste por agentes externos (cepillado traumático).',
          'Abfracción: término propuesto para lesiones cervicales en cuña atribuidas a fuerzas oclusales; su etiología exacta es objeto de debate y suele ser multifactorial.',
        ],
        keyPoints: ['Erosión: ácido no bacteriano.', 'Atrición: diente contra diente.', 'Abrasión: agente externo.'],
      },
    ],
    quiz: [
      q('pc1', 'En ICDAS, el código 5 corresponde a:', ['Superficie sana', 'Mancha blanca visible solo al secar', 'Cavidad clara con dentina visible', 'Sombra oscura sin cavidad'], 2, 'El código 5 es cavidad diferenciada con dentina visible.'),
      q('pc2', 'Una lesión de mancha blanca activa:', ['Siempre requiere restauración', 'Puede detenerse con control de biofilm y flúor', 'Es irreversible', 'Corresponde a necrosis pulpar'], 1, 'Las lesiones no cavitadas pueden manejarse de forma no invasiva.'),
      q('pc3', 'El desgaste por contacto diente-diente se denomina:', ['Erosión', 'Abrasión', 'Atrición', 'Abfracción'], 2, 'Típico del bruxismo.'),
      q('pc4', 'La erosión dental se debe a:', ['Ácidos de origen no bacteriano', 'Bacterias del biofilm', 'Fuerzas oclusales', 'Cepillado'], 0, 'Dieta ácida, reflujo o vómitos.'),
    ],
  },
  {
    id: 'semiologia-historia', areaId: 'semiologia', level: 'intermedio',
    title: 'Historia clínica y exploración',
    description: 'Anamnesis, exploración sistemática, clasificación ASA y odontograma.',
    practice: { label: 'Practicar con el odontograma', to: '/odontograma' },
    lessons: [
      {
        id: 'anamnesis', title: 'Anamnesis', minutes: 9, refs: ['asa'],
        body: [
          'La historia clínica incluye datos de filiación, motivo de consulta (con las palabras del paciente), enfermedad actual, antecedentes médicos, medicación, alergias, antecedentes odontológicos y hábitos.',
          'El dolor se caracteriza por localización, inicio, duración, intensidad, carácter, factores que lo provocan y alivian, e irradiación.',
          'La clasificación ASA describe el estado físico general (ASA I paciente sano a ASA VI muerte cerebral) y ayuda a planificar con seguridad.',
        ],
        keyPoints: ['Motivo de consulta con palabras del paciente.', 'Caracterizar el dolor.', 'Clasificación ASA.'],
      },
      {
        id: 'exploracion', title: 'Exploración y registro', minutes: 9, refs: ['iso3950', 'lindhe'],
        body: [
          'La exploración extraoral valora asimetrías, ganglios linfáticos, ATM y músculos. La intraoral, de forma sistemática, labios, mucosas, lengua, suelo de boca, paladar, orofaringe, encía y dientes.',
          'El odontograma registra el estado de cada diente y superficie con símbolos estandarizados. Los registros periodontales (sondaje, sangrado, movilidad) se recogen en el periodontograma.',
          'Las pruebas complementarias (radiografías, pruebas de sensibilidad pulpar) se indican en función de la historia y la exploración.',
        ],
        keyPoints: ['Exploración sistemática extra e intraoral.', 'Odontograma y periodontograma.', 'Pruebas complementarias justificadas.'],
      },
    ],
    quiz: [
      q('sh1', 'El motivo de consulta debe registrarse:', ['Con terminología técnica del profesional', 'Con las palabras del paciente', 'Solo si hay dolor', 'Al final de la historia'], 1, 'Refleja la preocupación real del paciente.'),
      q('sh2', 'Un paciente con enfermedad sistémica leve y controlada corresponde a:', ['ASA I', 'ASA II', 'ASA IV', 'ASA V'], 1, 'ASA II: enfermedad sistémica leve sin limitación funcional sustancial.'),
      q('sh3', '¿Dónde se registran profundidades de sondaje y sangrado?', ['Odontograma', 'Periodontograma', 'Cefalometría', 'Consentimiento'], 1, 'El periodontograma recoge los parámetros periodontales.'),
      q('sh4', '¿Qué NO forma parte de la caracterización del dolor?', ['Localización', 'Duración', 'Factores desencadenantes', 'Color de la encía'], 3, 'El color gingival es un hallazgo de exploración, no un rasgo del dolor.'),
    ],
  },
  {
    id: 'clinicas-endo-diagnostico', areaId: 'clinicas', level: 'avanzado',
    title: 'Diagnóstico pulpar y periapical',
    description: 'Terminología diagnóstica AAE y pruebas clínicas.',
    practice: { label: 'Resolver casos clínicos', to: '/casos' },
    lessons: [
      {
        id: 'terminologia', title: 'Terminología diagnóstica', minutes: 12, refs: ['aae2009', 'cohen'],
        body: [
          'Diagnóstico pulpar (AAE): pulpa normal; pulpitis reversible; pulpitis irreversible sintomática; pulpitis irreversible asintomática; necrosis pulpar; previamente tratado; tratamiento previamente iniciado.',
          'Pulpitis reversible: la inflamación debería resolverse al eliminar la causa; el dolor ante el frío es breve y desaparece en segundos.',
          'Pulpitis irreversible sintomática: dolor intenso, persistente (prolongado tras el estímulo térmico), espontáneo o referido.',
          'Diagnóstico periapical: tejidos apicales normales; periodontitis apical sintomática (dolor a la percusión o masticación); periodontitis apical asintomática (radiolucidez sin síntomas); absceso apical agudo; absceso apical crónico (con fístula); osteítis condensante.',
        ],
        keyPoints: ['Dolor breve al frío: reversible.', 'Dolor persistente: irreversible.', 'Fístula: absceso apical crónico.'],
      },
      {
        id: 'pruebas', title: 'Pruebas clínicas', minutes: 9, refs: ['cohen'],
        body: [
          'Las pruebas de sensibilidad (frío, calor, eléctrica) evalúan la respuesta neural, no el aporte vascular. Siempre se comparan con dientes control.',
          'La percusión y la palpación exploran la inflamación de los tejidos periapicales.',
          'Las radiografías periapicales y, en casos seleccionados, la CBCT complementan el diagnóstico; un diagnóstico nunca se basa en una sola prueba.',
        ],
        keyPoints: ['Pruebas de sensibilidad ≠ vitalidad.', 'Comparar con dientes control.', 'Diagnóstico integrado.'],
      },
    ],
    quiz: [
      q('ed1', 'Dolor intenso al frío que persiste varios minutos tras retirar el estímulo sugiere:', ['Pulpa normal', 'Pulpitis reversible', 'Pulpitis irreversible sintomática', 'Necrosis pulpar'], 2, 'La persistencia del dolor tras el estímulo es característica.'),
      q('ed2', 'Una fístula intraoral asociada a un diente necrótico sugiere:', ['Absceso apical crónico', 'Pulpitis reversible', 'Osteítis condensante', 'Tejidos apicales normales'], 0, 'El absceso apical crónico drena a través de un tracto sinuoso.'),
      q('ed3', 'Las pruebas térmicas evalúan principalmente:', ['El flujo sanguíneo pulpar', 'La respuesta de las fibras nerviosas', 'La densidad ósea', 'El ligamento periodontal'], 1, 'Son pruebas de sensibilidad, no de vitalidad.'),
      q('ed4', 'Dolor a la percusión con pulpa normal y sin radiolucidez puede corresponder a:', ['Periodontitis apical sintomática por trauma oclusal, entre otros', 'Necrosis', 'Absceso crónico', 'Pulpitis irreversible asintomática'], 0, 'La periodontitis apical sintomática no siempre tiene origen pulpar.'),
    ],
  },
  {
    id: 'clinicas-periodoncia', areaId: 'clinicas', level: 'avanzado',
    title: 'Diagnóstico periodontal (clasificación 2017)',
    description: 'Gingivitis, periodontitis, estadios y grados.',
    lessons: [
      {
        id: 'gingivitis', title: 'Salud gingival y gingivitis', minutes: 9, refs: ['caton2018', 'lindhe'],
        body: [
          'En la clasificación de 2017, un caso de gingivitis inducida por biofilm en un periodonto intacto se define, para estudios epidemiológicos, por un sangrado al sondaje (BOP) ≥ 10 % de los sitios, sin pérdida de inserción.',
          'La salud gingival clínica se asocia a BOP < 10 % y profundidades de sondaje ≤ 3 mm.',
          'La gingivitis es reversible con control de biofilm.',
        ],
        keyPoints: ['Gingivitis: BOP ≥ 10 %.', 'Sin pérdida de inserción.', 'Reversible.'],
      },
      {
        id: 'periodontitis', title: 'Estadios y grados de periodontitis', minutes: 12, refs: ['tonetti2018'],
        body: [
          'El estadio refleja gravedad y complejidad. Según la pérdida de inserción clínica (CAL) interdental en el sitio más afectado: estadio I 1–2 mm, estadio II 3–4 mm, estadios III y IV ≥ 5 mm. Los estadios III y IV se distinguen por la complejidad (p. ej., pérdida dentaria, colapso de mordida, necesidad de rehabilitación compleja).',
          'El grado refleja la velocidad de progresión: A (lenta), B (moderada), C (rápida). Se estima con evidencia directa o indirecta (pérdida ósea/edad) y se modifica por factores de riesgo como tabaquismo y diabetes.',
          'La extensión se describe como localizada (< 30 % de los dientes), generalizada o patrón molar/incisivo.',
        ],
        keyPoints: ['Estadio = gravedad (I–IV).', 'Grado = progresión (A–C).', 'Tabaco y diabetes modifican el grado.'],
      },
    ],
    quiz: [
      q('pe1', 'Una CAL interdental máxima de 3–4 mm sin pérdida dentaria por periodontitis corresponde a:', ['Estadio I', 'Estadio II', 'Estadio III', 'Estadio IV'], 1, 'Estadio II: CAL 3–4 mm.'),
      q('pe2', 'El grado de periodontitis describe:', ['La extensión', 'La velocidad de progresión', 'El número de dientes', 'La profundidad del surco'], 1, 'A lenta, B moderada, C rápida.'),
      q('pe3', 'Un caso de gingivitis (definición epidemiológica 2017) requiere BOP de al menos:', ['5 %', '10 %', '30 %', '50 %'], 1, 'BOP ≥ 10 % con periodonto intacto.'),
      q('pe4', '¿Qué factor modifica el grado de periodontitis?', ['Color de los dientes', 'Tabaquismo', 'Tipo de cepillo', 'Número de restauraciones'], 1, 'El tabaquismo y la diabetes son modificadores del grado.'),
    ],
  },
];

export interface Itinerary { id: Level; title: string; description: string; moduleIds: string[] }

export const ITINERARIES: Itinerary[] = [
  { id: 'principiante', title: 'Itinerario principiante', description: 'Primeros pasos: anatomía básica, tejidos dentarios, saliva, biofilm y caries.', moduleIds: ['anatomia-fundamentos', 'histologia-duros', 'fisiologia-saliva', 'microbiologia-biofilm', 'patologia-caries'] },
  { id: 'intermedio', title: 'Itinerario intermedio', description: 'Ciencias básicas aplicadas: morfología detallada, periodonto, desarrollo, bioquímica, materiales y semiología.', moduleIds: ['anatomia-permanente', 'histologia-periodonto', 'embriologia-odontogenesis', 'bioquimica-mineral', 'materiales-restauradores', 'semiologia-historia'] },
  { id: 'avanzado', title: 'Itinerario avanzado', description: 'Razonamiento clínico: farmacología, diagnóstico pulpar y periodontal, y casos.', moduleIds: ['farmacologia-anestesia', 'clinicas-endo-diagnostico', 'clinicas-periodoncia'] },
];

export const moduleById = (id: string) => MODULES.find((m) => m.id === id);
export const areaById = (id: string) => AREAS.find((a) => a.id === id);
export const lessonKey = (moduleId: string, lessonId: string) => `${moduleId}/${lessonId}`;

export function examQuestions(itinerary: Itinerary): QuizQuestion[] {
  return itinerary.moduleIds.flatMap((id) => moduleById(id)?.quiz ?? []);
}
