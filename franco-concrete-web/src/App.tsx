import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { FloatingUtilities } from './components/FloatingUtilities';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ROUTE_META, type PageRoute } from './data/siteData';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ServicesPage } from './pages/ServicesPage';

function parseRouteFromPath(pathname: string): PageRoute {
  const clean = pathname.replace(/\/+$/, '').toLowerCase();
  switch (clean) {
    case '/about':
      return 'about';
    case '/services':
      return 'services';
    case '/projects':
      return 'projects';
    case '/contact':
      return 'contact';
    default:
      return 'home';
  }
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromPath(window.location.pathname));
  const [pendingServiceType, setPendingServiceType] = useState<string | undefined>(undefined);
  const [pendingProjectId, setPendingProjectId] = useState<string | undefined>(undefined);

  const syncDocumentSeo = useCallback((activeRoute: PageRoute) => {
    const meta = ROUTE_META[activeRoute];
    document.title = meta.title;

    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);

    const ogTitleEl = document.querySelector('meta[property="og:title"]');
    if (ogTitleEl) ogTitleEl.setAttribute('content', meta.title);

    const ogDescEl = document.querySelector('meta[property="og:description"]');
    if (ogDescEl) ogDescEl.setAttribute('content', meta.description);
  }, []);

  useEffect(() => {
    syncDocumentSeo(route);
  }, [route, syncDocumentSeo]);

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseRouteFromPath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback(
    (nextRoute: PageRoute, options?: { serviceType?: string; projectId?: string }) => {
      setPendingServiceType(options?.serviceType);
      setPendingProjectId(options?.projectId);
      setRoute(nextRoute);

      const targetPath = ROUTE_META[nextRoute].path;
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#0B2559]">
        <Navbar currentRoute={route} onNavigate={navigate} />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            >
              {route === 'home' && <HomePage onNavigate={navigate} />}
              {route === 'about' && <AboutPage onNavigate={navigate} />}
              {route === 'services' && <ServicesPage onNavigate={navigate} />}
              {route === 'projects' && (
                <ProjectsPage initialProjectId={pendingProjectId} onNavigate={navigate} />
              )}
              {route === 'contact' && (
                <ContactPage defaultProjectType={pendingServiceType} />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={navigate} />
        <FloatingUtilities />
      </div>
    </MotionConfig>
  );
}
