import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { BUSINESS_INFO, type PageRoute } from '../data/siteData';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

const FOOTER_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'about', label: 'About Us' },
  { route: 'services', label: 'Our Services' },
  { route: 'projects', label: 'Our Projects' },
  { route: 'contact', label: 'Contact & Estimates' },
];

export function Footer({ onNavigate }: FooterProps) {
  const go = (route: PageRoute) => (e: React.MouseEvent) => {
    e.preventDefault();
    onNavigate(route);
  };

  return (
    <footer className="bg-[#0B2559] text-white concrete-grain-dark border-t border-[#CBD2DE]/20">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10 py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-5">
            <a
              href="/"
              onClick={go('home')}
              className="font-display text-3xl font-bold tracking-[0.06em] uppercase text-white inline-block"
            >
              {BUSINESS_INFO.name}
            </a>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#CBD5E1]">
              Dependable residential and commercial concrete contractor serving {BUSINESS_INFO.cityStateZip}.
              Driveways, patios, sidewalks, foundations, slabs, and flatwork built with disciplined preparation.
            </p>
            <p className="mt-5 text-xs tracking-wide uppercase text-[#93C5FD] font-medium">
              {BUSINESS_INFO.established} · {BUSINESS_INFO.status} · {BUSINESS_INFO.cityStateZip}
            </p>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-3">
            <h2 className="font-display text-sm tracking-[0.12em] uppercase text-[#94A3B8]">
              Navigation
            </h2>
            <ul className="mt-5 space-y-3 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.route}>
                  <a
                    href={link.route === 'home' ? '/' : `/${link.route}`}
                    onClick={go(link.route)}
                    className="inline-flex items-center gap-1.5 text-[#E2E8F0] hover:text-[#93C5FD] transition-colors"
                  >
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-4">
            <h2 className="font-display text-sm tracking-[0.12em] uppercase text-[#94A3B8]">
              Contact Franco Concrete
            </h2>
            <div className="mt-5 space-y-4 text-sm">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex items-start gap-3 text-white hover:text-[#93C5FD] transition-colors"
              >
                <Phone className="h-4 w-4 mt-0.5 text-[#93C5FD] shrink-0" />
                <span className="font-mono-tabular text-base font-medium">
                  {BUSINESS_INFO.phoneDisplay}
                </span>
              </a>
              <a
                href={BUSINESS_INFO.emailHref}
                className="flex items-start gap-3 text-[#E2E8F0] hover:text-[#93C5FD] transition-colors break-all"
              >
                <Mail className="h-4 w-4 mt-0.5 text-[#93C5FD] shrink-0" />
                <span>{BUSINESS_INFO.email}</span>
              </a>
              <div className="flex items-start gap-3 text-[#CBD5E1]">
                <MapPin className="h-4 w-4 mt-0.5 text-[#93C5FD] shrink-0" />
                <span>{BUSINESS_INFO.locationFull}</span>
              </div>
            </div>

            <div className="mt-7">
              <a
                href="/contact"
                onClick={go('contact')}
                className="inline-flex items-center gap-2 border border-[#93C5FD]/60 text-[#E2E8F0] hover:bg-[#1D4ED8] hover:border-[#1D4ED8] hover:text-white px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                <span>Request a Free Estimate</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs text-[#94A3B8]">
          <p>
            © {new Date().getFullYear()} {BUSINESS_INFO.name}. All rights reserved.
          </p>
          <p>
            {BUSINESS_INFO.established} · {BUSINESS_INFO.status} · {BUSINESS_INFO.cityStateZip}
          </p>
        </div>
      </div>
    </footer>
  );
}
