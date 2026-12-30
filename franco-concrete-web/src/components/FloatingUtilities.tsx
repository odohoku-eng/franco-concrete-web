import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS_INFO } from '../data/siteData';

export function FloatingUtilities() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setShowBackToTop(window.scrollY > 420);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Mobile floating call button — compact so total fixed UI stays well below 15% viewport height */}
      <a
        href={BUSINESS_INFO.phoneHref}
        aria-label={`Call Franco Concrete at ${BUSINESS_INFO.phoneDisplay}`}
        className="fixed bottom-4 left-4 z-40 inline-flex md:hidden h-12 items-center gap-2 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-4 text-sm font-semibold shadow-lg transition-colors border border-white/25"
      >
        <Phone className="h-4 w-4" />
        <span className="whitespace-nowrap">Call Now</span>
      </a>

      {/* Back to top button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            aria-label="Back to top"
            onClick={scrollToTop}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-4 z-40 inline-flex h-12 w-12 items-center justify-center bg-[#0B2559] text-white border border-[#CBD2DE]/35 hover:bg-[#1D4ED8] hover:border-[#93C5FD] transition-colors shadow-lg cursor-pointer"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
