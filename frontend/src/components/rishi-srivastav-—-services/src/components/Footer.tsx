import { ArrowUpRight } from 'lucide-react';
import { Link } from '../lib/router';
import { SERVICES } from '../data/services';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E4E1DA] bg-[#FAF9F7]">
      <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Link
              to="/services"
              className="font-display text-[20px] font-semibold tracking-[-0.02em] text-[#18181B] transition-colors hover:text-[#C2410C]"
            >
              Rishi Srivastav
            </Link>
            <p className="mt-4 max-w-sm text-[15px] leading-[1.65] text-[#47474E]">
              Full-stack web developer building modern websites, web applications, and thoughtful digital interfaces with clean engineering.
            </p>
            <a
              href="mailto:rishisrivastav4343@gmail.com"
              className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-medium text-[#18181B] underline decoration-[#CFCBC2] underline-offset-4 transition-colors hover:text-[#C2410C] hover:decoration-[#C2410C]"
            >
              <span>rishisrivastav4343@gmail.com</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-[13px] font-semibold text-[#18181B]">Navigation</h2>
            <ul className="mt-4 space-y-2.5 text-[14px] text-[#47474E]">
              <li>
                <Link to="/services" className="transition-colors hover:text-[#C2410C]">
                  Services
                </Link>
              </li>
              <li>
                <Link to="/work" className="transition-colors hover:text-[#C2410C]">
                  Selected Work
                </Link>
              </li>
              <li>
                <Link to="/about" className="transition-colors hover:text-[#C2410C]">
                  About
                </Link>
              </li>
              <li>
                <Link to="/contact" className="transition-colors hover:text-[#C2410C]">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h2 className="font-sans text-[13px] font-semibold text-[#18181B]">Services</h2>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 text-[14px] text-[#47474E] sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 lg:gap-x-6">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services#${service.id}`}
                    className="transition-colors hover:text-[#C2410C]"
                  >
                    {service.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#E4E1DA] pt-7 text-[13px] text-[#66666E] sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Rishi Srivastav. All rights reserved.</p>
          <p>Web Development · Full-Stack Engineering</p>
        </div>
      </div>
    </footer>
  );
}
