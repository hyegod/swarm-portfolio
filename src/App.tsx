import { lazy, Suspense } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ElevationScrollBar } from './components/ElevationScrollBar';
import { CranePreloader } from './components/CranePreloader';
import { RouteTransition } from './components/RouteTransition';
import { useSmoothScroll } from './hooks/useSmoothScroll';
import { usePageMeta } from './hooks/usePageMeta';
import { HomePage } from './pages/HomePage';

const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const WorksPage = lazy(() => import('./pages/WorksPage').then((m) => ({ default: m.WorksPage })));
const DisciplinesPage = lazy(() => import('./pages/DisciplinesPage').then((m) => ({ default: m.DisciplinesPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })));

export function App() {
  const { pathname, hash } = useLocation();
  const scrollStateRef = useSmoothScroll(pathname, hash);
  usePageMeta(pathname);

  return (
    <>
      <a href="#main-content" className="skip-link visually-hidden">Skip to content</a>
      <CranePreloader />
      <RouteTransition pathname={pathname} />
      <ElevationScrollBar scrollRef={scrollStateRef} pathname={pathname} />
      <Navbar />
      <main id="main-content">
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/works" element={<WorksPage />} />
            <Route path="/disciplines" element={<DisciplinesPage />} />
            <Route path="/capabilities" element={<DisciplinesPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="*" element={<HomePage />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
