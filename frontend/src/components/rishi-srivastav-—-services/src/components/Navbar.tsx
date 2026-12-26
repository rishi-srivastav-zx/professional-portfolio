import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useRouter } from '../lib/router';

const NAV_ITEMS = [
  { label: 'Services', to: '/services' },
  { label: 'Work', to: '/work' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { pathname } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isActive = (to: string) => {
    if (to === '/services') return pathname === '/' || pathname === '/services';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-[#FAF9F7]/95 backdrop-blur-sm border-b border-[#E4E1DA]'
          : 'bg-[#FAF9F7] border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8 lg:px-12">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/services"
          className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[#18181B] hover:text-[#C2410C] transition-colors whitespace-nowrap shrink-0"
        >
          Rishi Srivastav
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const active = isActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`nav-link text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#18181B]'
                    : 'text-[#66666E] hover:text-[#18181B]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/contact"
            className="hidden sm:inline-flex items-center justify-center rounded-sm bg-[#18181B] px-4 py-2 text-[13px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C] whitespace-nowrap shrink-0"
          >
            Discuss Your Project
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-panel"
            onClick={() => setMobileOpen((open) => !open)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-sm text-[#18181B] transition-colors hover:bg-[#F3F1EC] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="border-t border-[#E4E1DA] bg-[#FAF9F7] px-5 py-5 md:hidden"
        >
          <div className="flex flex-col divide-y divide-[#E4E1DA]">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[48px] items-center justify-between text-[16px] font-medium transition-colors ${
                    active ? 'text-[#C2410C]' : 'text-[#18181B] hover:text-[#C2410C]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <span className="font-mono text-[11px] text-[#C2410C]">Current</span>
                  )}
                </Link>
              );
            })}
          </div>
          <div className="mt-5">
            <Link
              to="/contact"
              className="flex min-h-[46px] w-full items-center justify-center rounded-sm bg-[#18181B] px-5 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C]"
            >
              Discuss Your Project
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
