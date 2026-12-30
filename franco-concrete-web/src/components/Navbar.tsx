import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Phone, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BUSINESS_INFO, type PageRoute } from '../data/siteData';

interface NavbarProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

const NAV_ITEMS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About' },
  { route: 'services', label: 'Services' },
  { route: 'projects', label: 'Projects' },
  { route: 'contact', label: 'Contact' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLinkClick = (route: PageRoute) => {
    setMenuOpen(false);
    onNavigate(route);
  };

  const isDarkHeroTop = currentRoute === 'home' && !scrolled && !menuOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        isDarkHeroTop
          ? 'bg-[#0B2559]/80 backdrop-blur-md border-b border-[#CBD2DE]/20 text-white'
          : 'bg-[#0B2559]/97 backdrop-blur-md border-b border-[#CBD2DE]/20 text-white'
      }`}
    >
      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-10">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="font-display text-2xl font-bold tracking-[0.06em] uppercase text-white whitespace-nowrap shrink-0 hover:text-[#93C5FD] transition-colors"
        >
          {BUSINESS_INFO.name}
        </a>

        {/* Zone 2: 5 concise single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route === 'home' ? '/' : `/${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                  active ? 'text-[#93C5FD]' : 'text-[#E2E8F0] hover:text-white'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-rule"
                    className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-[#CBD5E1]"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action on desktop, menu toggle on mobile */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/contact"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('contact');
            }}
            className="hidden md:inline-flex items-center justify-center bg-[#1D4ED8] hover:bg-[#1E40AF] border border-[#93C5FD]/30 text-white text-sm font-semibold px-5 py-2.5 transition-colors whitespace-nowrap shrink-0"
          >
            Get a Free Estimate
          </a>

          <button
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex md:hidden h-11 w-11 items-center justify-center border border-[#CBD2DE]/30 text-white hover:border-[#93C5FD] hover:text-[#93C5FD] transition-colors"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden border-t border-white/15 bg-[#0B2559] px-5 pb-8 pt-4"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-white/10">
              {NAV_ITEMS.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.route === 'home' ? '/' : `/${item.route}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.route);
                    }}
                    className={`py-4 font-display text-2xl tracking-wide uppercase transition-colors ${
                      active ? 'text-[#93C5FD]' : 'text-white hover:text-[#93C5FD]'
                    }`}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>

            <div className="mt-6 flex flex-col gap-3">
              <a
                href="/contact"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('contact');
                }}
                className="flex h-12 items-center justify-center bg-[#1D4ED8] hover:bg-[#1E40AF] text-white font-semibold text-sm transition-colors"
              >
                Get a Free Estimate
              </a>
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex h-12 items-center justify-center gap-2 border border-[#CBD2DE]/35 text-white font-semibold text-sm hover:border-[#93C5FD] transition-colors"
              >
                <Phone className="h-4 w-4 text-[#93C5FD]" />
                <span>Call {BUSINESS_INFO.phoneDisplay}</span>
              </a>
            </div>

            <p className="mt-5 text-xs text-[#CBD5E1]">
              {BUSINESS_INFO.cityStateZip} · {BUSINESS_INFO.status} · {BUSINESS_INFO.establishedShort}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
