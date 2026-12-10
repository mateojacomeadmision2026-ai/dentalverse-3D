export type ModuleStatus = 'disponible' | 'parcial' | 'planificado';

export interface RoadmapItem { id: string; title: string; status: ModuleStatus; description: string; route?: string; phase: number }

/** Estado real de los módulos. Se actualiza cuando una funcionalidad se implementa de verdad. */
export const ROADMAP: RoadmapItem[] = [
  { id: 'dashboard', phase: 1, title: 'Dashboard', status: 'disponible', route: '/', description: 'Panel con progreso, accesos y estado de módulos.' },
  { id: 'atlas', phase: 1, title: 'Atlas dental 3D', status: 'parcial', route: '/atlas', description: 'Arcadas permanente y temporal con 52 dientes generados a partir de su morfología, encía y hueso alveolar esquemáticos, vista individual con capas, transparencia y corte. Pendiente: cráneo, ATM, músculos, nervios, vasos, lengua y glándulas.' },
  { id: 'odontograma', phase: 1, title: 'Odontograma digital', status: 'disponible', route: '/odontograma', description: 'FDI, dentición permanente, temporal y mixta, superficies, estados, historial, JSON e impresión.' },
  { id: 'academia', phase: 1, title: 'Academia', status: 'parcial', route: '/academia', description: '11 áreas, 14 módulos, itinerarios, cuestionarios, exámenes acumulativos, notas e insignias. Se ampliarán los módulos por área.' },
  { id: 'histologia', phase: 1, title: 'Laboratorio de histología', status: 'disponible', route: '/laboratorio/histologia', description: 'Corte interactivo, microscopio virtual procedimental y modo de identificación.' },
  { id: 'casos', phase: 1, title: 'Pacientes virtuales', status: 'parcial', route: '/casos', description: '6 de 20 casos previstos, con decisiones, justificación escrita y retroalimentación.' },
  { id: 'periodoncia', phase: 2, title: 'Periodoncia y periodontograma', status: 'planificado', description: 'Sondaje simulado, registro de PS, NIC, sangrado, movilidad y furcas.' },
  { id: 'operatoria', phase: 2, title: 'Simulador de operatoria', status: 'planificado', description: 'Identificación de caries, instrumental, preparación conceptual, aislamiento y resinas.' },
  { id: 'endodoncia', phase: 2, title: 'Simulador de endodoncia', status: 'planificado', description: 'Acceso, longitud de trabajo, irrigación, instrumentación y obturación.' },
  { id: 'radiologia', phase: 3, title: 'Radiología dental', status: 'planificado', description: 'Galería de imágenes sintéticas etiquetadas con herramientas de brillo, contraste y anotación.' },
  { id: 'ortodoncia', phase: 3, title: 'Ortodoncia y ortopedia', status: 'planificado', description: 'Clasificación de Angle, biomecánica conceptual y comparación de posiciones.' },
  { id: 'cirugia', phase: 4, title: 'Cirugía oral y maxilofacial', status: 'planificado', description: 'Terceros molares, fracturas, principios de exodoncia y planificación conceptual.' },
  { id: 'implantes', phase: 4, title: 'Implantología y rehabilitación', status: 'planificado', description: 'Osteointegración, prótesis y planificación conceptual.' },
  { id: 'craneo', phase: 4, title: 'Atlas de cabeza y cuello', status: 'planificado', description: 'Cráneo, ATM, músculos masticadores, nervios V y VII, vasos, lengua y glándulas salivales.' },
];
