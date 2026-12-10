export type HistoId = 'esmalte' | 'dentina' | 'pulpa' | 'odontoblastos' | 'tubulos' | 'cemento' | 'ligamento' | 'encia' | 'hueso';

export interface HistoStructure {
  id: HistoId;
  name: string;
  color: string;
  summary: string;
  composition?: string;
  features: string[];
  clinical: string;
  /** Qué se observa en el microscopio virtual. */
  microscope: string;
  refs: string[];
}

export const HISTO_STRUCTURES: HistoStructure[] = [
  {
    id: 'esmalte', name: 'Esmalte', color: '#f4f1e8',
    summary: 'Tejido acelular y altamente mineralizado que cubre la corona anatómica.',
    composition: '≈96 % mineral (hidroxiapatita carbonatada), <1 % orgánico, resto agua (en peso).',
    features: ['Prismas o varillas del esmalte con patrón en "ojo de cerradura"', 'Esmalte interprismático', 'Estrías de Retzius y periquimatías', 'Bandas de Hunter-Schreger', 'Penachos, laminillas y husos adamantinos cerca de la UAD'],
    clinical: 'No se regenera; su desmineralización inicial (mancha blanca) puede remineralizarse. El grabado ácido aprovecha su estructura prismática para la adhesión.',
    microscope: 'Corte transversal de prismas: unidades en ojo de cerradura empaquetadas, con vainas prismáticas más oscuras.',
    refs: ['tencate'],
  },
  {
    id: 'dentina', name: 'Dentina', color: '#e9d8a6',
    summary: 'Tejido mineralizado que forma la mayor parte del diente y rodea la pulpa.',
    composition: '≈70 % mineral, ≈20 % orgánico (colágeno tipo I), ≈10 % agua (en peso).',
    features: ['Dentina del manto, circumpulpar y predentina', 'Dentina peritubular e intertubular', 'Líneas de von Ebner y de Owen', 'Capa granular de Tomes en la raíz'],
    clinical: 'Su permeabilidad aumenta hacia la pulpa. La teoría hidrodinámica explica la hipersensibilidad dentinaria.',
    microscope: 'Corte longitudinal: túbulos paralelos con trayecto en "S" en la corona, rodeados de dentina peritubular más mineralizada.',
    refs: ['tencate'],
  },
  {
    id: 'tubulos', name: 'Túbulos dentinarios', color: '#c9a227',
    summary: 'Conductos que atraviesan la dentina desde la pulpa hasta la UAD o la UCD.',
    features: ['Densidad aproximada de 45 000–65 000/mm² cerca de la pulpa y menor en la periferia', 'Diámetro mayor cerca de la pulpa (≈2,5 µm) que en la periferia (≈1 µm)', 'Contienen prolongaciones odontoblásticas y fluido dentinario', 'Ramificaciones laterales'],
    clinical: 'La dentina profunda es más permeable: relevante para la protección pulpar y la adhesión. La esclerosis tubular reduce la permeabilidad.',
    microscope: 'Corte transversal: perfiles circulares de túbulos; la densidad aumenta al acercarse a la pulpa.',
    refs: ['tencate', 'cohen'],
  },
  {
    id: 'odontoblastos', name: 'Odontoblastos', color: '#d16b86',
    summary: 'Células formadoras de dentina, dispuestas en empalizada en la periferia pulpar.',
    features: ['Cuerpo celular en la pulpa y prolongación en el túbulo', 'Uniones intercelulares', 'Formación de dentina durante toda la vida (secundaria y terciaria)', 'Pueden ser sustituidos por células similares a odontoblastos tras una lesión'],
    clinical: 'Responden a la caries formando dentina reaccional; su destrucción con ciertas agresiones puede dar lugar a dentina reparativa por células de reemplazo.',
    microscope: 'Capa en empalizada de células columnares en el borde de la pulpa, bajo la predentina.',
    refs: ['tencate', 'cohen'],
  },
  {
    id: 'pulpa', name: 'Pulpa', color: '#e07a7a',
    summary: 'Tejido conectivo laxo especializado, inervado y vascularizado.',
    features: ['Zona odontoblástica', 'Zona pobre en células (de Weil)', 'Zona rica en células', 'Núcleo pulpar con vasos y nervios (plexo de Raschkow subodontoblástico)'],
    clinical: 'Su encierro en paredes rígidas condiciona la respuesta inflamatoria. Las pruebas de sensibilidad evalúan la respuesta nerviosa.',
    microscope: 'Fibroblastos, vasos sanguíneos de diferentes calibres y haces nerviosos en una matriz laxa.',
    refs: ['tencate', 'cohen'],
  },
  {
    id: 'cemento', name: 'Cemento', color: '#b5a27a',
    summary: 'Tejido mineralizado avascular que cubre la raíz.',
    composition: '≈45–50 % mineral en peso.',
    features: ['Cemento acelular de fibras extrínsecas (cervical y medio)', 'Cemento celular de fibras intrínsecas o mixtas (apical, furcas)', 'Cementocitos en lagunas con canalículos', 'Relación con el esmalte en la UAC: superposición, contacto o separación'],
    clinical: 'Su aposición continua compensa la erupción pasiva; participa en la reparación de reabsorciones.',
    microscope: 'Cemento celular: lagunas con cementocitos y canalículos orientados hacia el ligamento.',
    refs: ['tencate'],
  },
  {
    id: 'ligamento', name: 'Ligamento periodontal', color: '#f0a6a6',
    summary: 'Tejido conectivo denso que une el cemento al hueso alveolar.',
    features: ['Espesor ≈0,15–0,38 mm', 'Grupos de fibras: crestales, horizontales, oblicuas, apicales e interradiculares', 'Fibroblastos, restos de Malassez, células madre', 'Mecanorreceptores'],
    clinical: 'Su ensanchamiento radiográfico puede indicar trauma oclusal o inflamación periapical.',
    microscope: 'Haces de colágeno oblicuos que se insertan como fibras de Sharpey en cemento y hueso.',
    refs: ['tencate', 'lindhe'],
  },
  {
    id: 'encia', name: 'Encía', color: '#f2a0b4',
    summary: 'Mucosa masticatoria que rodea el cuello dentario y cubre el hueso alveolar.',
    features: ['Epitelio oral queratinizado con crestas epiteliales', 'Epitelio del surco', 'Epitelio de unión (no queratinizado, hemidesmosomas)', 'Lámina propia con fibras gingivales'],
    clinical: 'El sangrado al sondaje refleja inflamación del tejido conectivo bajo el epitelio del surco/bolsa.',
    microscope: 'Epitelio estratificado queratinizado con crestas interdigitadas con la lámina propia.',
    refs: ['lindhe', 'tencate'],
  },
  {
    id: 'hueso', name: 'Hueso alveolar', color: '#ddd5c7',
    summary: 'Parte de los maxilares que aloja los alveolos dentarios.',
    features: ['Hueso alveolar propiamente dicho (fasciculado; lámina dura)', 'Hueso de soporte: corticales y esponjoso', 'Osteonas, osteocitos en lagunas', 'Remodelado continuo'],
    clinical: 'Se reabsorbe tras la pérdida dentaria; su pérdida marginal es un signo radiográfico de periodontitis.',
    microscope: 'Osteonas con conducto de Havers central y laminillas concéntricas con osteocitos.',
    refs: ['tencate', 'lindhe'],
  },
];

export const histoById = (id: string) => HISTO_STRUCTURES.find((h) => h.id === id);
