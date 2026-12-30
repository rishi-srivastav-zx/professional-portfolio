import type {MouseEvent} from 'react';
import {useRouter} from '../lib/router';

export function Footer() {
  const {navigate} = useRouter();

  const handleLinkClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate(href);
  };

  return (
    <footer className="border-t border-[rgba(15,15,14,0.1)] bg-[#F6F6F4]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-5 py-10 text-sm text-[#5F5F5B] sm:flex-row sm:items-center sm:px-8">
        <p>© {new Date().getFullYear()} Shan. Crafted with curiosity and restraint.</p>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6">
          <a
            href="/"
            onClick={(e) => handleLinkClick(e, '/')}
            className="whitespace-nowrap transition-colors hover:text-[#0F0F0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] rounded"
          >
            Portfolio
          </a>
          <a
            href="/#work"
            onClick={(e) => handleLinkClick(e, '/#work')}
            className="whitespace-nowrap transition-colors hover:text-[#0F0F0E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] rounded"
          >
            Work
          </a>
          <a
            href="/buy-me-a-coffee"
            onClick={(e) => handleLinkClick(e, '/buy-me-a-coffee')}
            className="whitespace-nowrap font-medium text-[#0F0F0E] underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] rounded"
          >
            Buy me a coffee
          </a>
        </nav>
      </div>
    </footer>
  );
}
