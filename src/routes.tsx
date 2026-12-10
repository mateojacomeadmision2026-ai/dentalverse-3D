import { lazy } from 'react';

export const Dashboard = lazy(() => import('./features/dashboard/Dashboard'));
export const AtlasPage = lazy(() => import('./features/atlas/AtlasPage'));
export const OdontogramPage = lazy(() => import('./features/odontogram/OdontogramPage'));
export const AcademyHome = lazy(() => import('./features/academy/AcademyHome'));
export const ModulePage = lazy(() => import('./features/academy/ModulePage'));
export const LessonPage = lazy(() => import('./features/academy/LessonPage'));
export const ExamPage = lazy(() => import('./features/academy/ExamPage'));
export const HistologyLab = lazy(() => import('./features/histology/HistologyLab'));
export const CasesList = lazy(() => import('./features/cases/CasesList'));
export const CasePlayer = lazy(() => import('./features/cases/CasePlayer'));
export const LibraryPage = lazy(() => import('./features/library/LibraryPage'));
export const ProfilePage = lazy(() => import('./features/profile/ProfilePage'));
export const RoadmapPage = lazy(() => import('./features/roadmap/RoadmapPage'));

/** Rutas declaradas (usadas también por las pruebas de navegación). */
export const ROUTE_PATHS = [
  '/', '/atlas', '/odontograma', '/academia', '/academia/modulo/:moduleId', '/academia/modulo/:moduleId/:lessonId',
  '/academia/examen/:itineraryId', '/laboratorio/histologia', '/casos', '/casos/:caseId', '/biblioteca', '/perfil', '/modulos',
] as const;
