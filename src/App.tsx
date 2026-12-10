import { Suspense } from 'react';
import { HashRouter, Route, Routes, Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import * as P from './routes';

function Loading() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-slate-500">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
        <span className="text-sm">Cargando…</span>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="card p-8 text-center">
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <Link to="/" className="btn-primary mt-4">Volver al inicio</Link>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Layout>
      <ErrorBoundary>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<P.Dashboard />} />
            <Route path="/atlas" element={<P.AtlasPage />} />
            <Route path="/odontograma" element={<P.OdontogramPage />} />
            <Route path="/academia" element={<P.AcademyHome />} />
            <Route path="/academia/modulo/:moduleId" element={<P.ModulePage />} />
            <Route path="/academia/modulo/:moduleId/:lessonId" element={<P.LessonPage />} />
            <Route path="/academia/examen/:itineraryId" element={<P.ExamPage />} />
            <Route path="/laboratorio/histologia" element={<P.HistologyLab />} />
            <Route path="/casos" element={<P.CasesList />} />
            <Route path="/casos/:caseId" element={<P.CasePlayer />} />
            <Route path="/biblioteca" element={<P.LibraryPage />} />
            <Route path="/perfil" element={<P.ProfilePage />} />
            <Route path="/modulos" element={<P.RoadmapPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  );
}

/** HashRouter: compatible con subrutas estáticas de GitHub Pages sin configuración del servidor. */
export default function App() {
  return (
    <HashRouter>
      <AppRoutes />
    </HashRouter>
  );
}
