import {useState, type MouseEvent} from 'react';
import {Menu, X} from 'lucide-react';
import {useRouter} from '../lib/router';
import {HangingCoffeeMug} from './HangingCoffeeMug';

interface NavLinkItem {
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  {label: 'Work', href: '/#work'},
  {label: 'About', href: '/#about'},
  {label: 'Contact', href: '/#contact'},
];

export function Header() {
  const {pathname, navigate} = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    setMobileMenuOpen(false);
    navigate(href);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[rgba(15,15,14,0.1)] bg-[#F6F6F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:gap-8 sm:px-8">
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="font-display text-xl font-semibold tracking-tight text-[#0F0F0E] whitespace-nowrap shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4]"
        >
          Shan
        </a>

        {/* Zone 2: Concise single-line desktop nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium text-[#5F5F5B]"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="whitespace-nowrap shrink-0 py-1 text-[#5F5F5B] underline-offset-4 transition-colors hover:text-[#0F0F0E] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4] rounded"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Monochrome hanging coffee mug + mobile menu trigger */}
        <div className="flex h-full items-start gap-2 shrink-0">
          <HangingCoffeeMug isActive={pathname === '/buy-me-a-coffee'} />

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden self-center inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#0F0F0E] transition-colors hover:bg-[#ECECE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Compact mobile drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[rgba(15,15,14,0.1)] bg-[#F6F6F4] px-5 py-3"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => handleLinkClick(e, item.href)}
                className="flex h-11 items-center rounded-lg px-3 text-sm font-medium text-[#0F0F0E] transition-colors hover:bg-[#ECECE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
              >
                {item.label}
              </a>
            ))}
            <a
              href="/buy-me-a-coffee"
              onClick={(e) => handleLinkClick(e, '/buy-me-a-coffee')}
              className="flex h-11 items-center rounded-lg px-3 text-sm font-medium text-[#0F0F0E] underline underline-offset-4 transition-colors hover:bg-[#ECECE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
            >
              Buy me a coffee
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
