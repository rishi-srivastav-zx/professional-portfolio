import {useEffect, useState, type MouseEvent} from 'react';
import {ArrowRight, ArrowUpRight, Coffee, X} from 'lucide-react';
import {useRouter, useSeo} from '../lib/router';

interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  detail: string;
  imageUrl: string;
  imageAlt: string;
  role: string;
}

const PROJECTS: PortfolioProject[] = [
  {
    id: 'quiet-system',
    title: 'Editorial Design System',
    category: 'Design Systems',
    year: '2026',
    summary: 'A tactile token library built for calm reading, crisp contrast, and modular layouts.',
    detail:
      'Designed around neutral smokey-white surfaces, restrained typographic rhythm, and reusable layout primitives that scale comfortably from mobile essays to wide desktop showcases.',
    imageUrl: '/src/assets/images/portfolio_design_system_1798545290085.jpg',
    imageAlt: 'Open linen-bound sketchbook with interface wireframes beside swatch cards',
    role: 'Art Direction & Token Architecture',
  },
  {
    id: 'daylight-studio',
    title: 'Daylight Writing Workspace',
    category: 'Web Interfaces',
    year: '2025',
    summary: 'A distraction-free browser environment for drafting, organizing notes, and shipping faster.',
    detail:
      'Crafted with crisp keyboard navigation, instant local transitions, and subtle micro-interactions that stay out of the writer’s way while keeping the interface feeling alive.',
    imageUrl: '/src/assets/images/portfolio_web_interface_1798545289701.jpg',
    imageAlt: 'Minimalist sunlit workspace with laptop, notebook, and espresso cup',
    role: 'Design & Frontend Engineering',
  },
  {
    id: 'linen-stationery',
    title: 'Tactile Identity & Print Notes',
    category: 'Brand Identity',
    year: '2025',
    summary: 'Minimal blind-debossed stationery and visual guidelines for an independent studio.',
    detail:
      'Explored honest materials—thick uncoated cotton stock, embossed envelopes, and restrained geometric marks—so physical correspondence mirrors the quiet tone of the web.',
    imageUrl: '/src/assets/images/portfolio_brand_identity_1798545291483.jpg',
    imageAlt: 'Blind-debossed cotton paper cards and minimalist envelopes resting on stone',
    role: 'Brand Identity & Print Direction',
  },
];

export function PortfolioHomePage() {
  useSeo({
    title: 'Shan Portfolio — Design, Development & Creative Work',
    description:
      "Explore Shan's personal portfolio of thoughtful web interfaces, design systems, and independent creative projects — and visit the coffee corner.",
    robots: 'index, follow',
  });

  const {navigate} = useRouter();
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!selectedProject) return;

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedProject(null);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [selectedProject]);

  const handleCoffeeLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    event.preventDefault();
    navigate('/buy-me-a-coffee');
  };

  return (
    <div className="bg-[#F6F6F4] text-[#0F0F0E]">
      {/* Split-screen monochrome editorial hero */}
      <section className="mx-auto max-w-6xl px-5 pt-14 pb-16 sm:px-8 sm:pt-20 sm:pb-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="flex flex-col justify-center lg:col-span-6 animate-soft-rise">
            <h1 className="font-display text-[clamp(2.4rem,4.5vw,3.85rem)] font-medium leading-[1.06] tracking-[-0.025em] text-[#0F0F0E]">
              Thoughtful digital craft, built with quiet precision.
            </h1>

            <p className="mt-6 max-w-[52ch] text-base leading-[1.75] text-[#5F5F5B]">
              I&apos;m Shan — a designer and frontend developer exploring calm interfaces, crisp
              typography, and small interactive details that make the web feel memorable.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="/#work"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/#work');
                }}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#0F0F0E] px-6 py-3 text-sm font-medium text-[#F6F6F4] whitespace-nowrap transition-colors hover:bg-[#2B2B28] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4]"
              >
                <span>Explore selected work</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>

              <a
                href="/buy-me-a-coffee"
                onClick={handleCoffeeLink}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium text-[#0F0F0E] whitespace-nowrap underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
              >
                <Coffee className="h-4 w-4" aria-hidden="true" />
                <span>Buy me a coffee</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 animate-soft-rise" style={{animationDelay: '80ms'}}>
            <div className="h-full overflow-hidden rounded-2xl border border-[rgba(15,15,14,0.1)] bg-[#ECECE9]">
              <img
                src="/src/assets/images/portfolio_web_interface_1798545289701.jpg"
                alt="Sunlit independent designer desk with laptop, notebook, and espresso cup"
                referrerPolicy="no-referrer"
                className="aspect-[4/3] h-full w-full object-cover grayscale contrast-[1.06]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Hairline divider */}
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="h-px w-full bg-[rgba(15,15,14,0.1)]" />
      </div>

      {/* Selected Work */}
      <section id="work" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-16 sm:px-8 sm:py-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.5rem)] font-medium tracking-tight text-[#0F0F0E]">
              Selected work
            </h2>
            <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[#5F5F5B]">
              A few recent explorations in design systems, interfaces, and tactile visual craft.
            </p>
          </div>
          <span className="text-xs text-[#5F5F5B] tabular-nums">2025 — 2026</span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {PROJECTS.map((project) => (
            <button
              key={project.id}
              type="button"
              onClick={() => setSelectedProject(project)}
              className="group flex flex-col rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F6F4]"
            >
              <div className="w-full overflow-hidden rounded-2xl border border-[rgba(15,15,14,0.08)] bg-[#ECECE9]">
                {!failedImages[project.id] ? (
                  <img
                    src={project.imageUrl}
                    alt={project.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({...prev, [project.id]: true}))}
                    className="aspect-[4/3] w-full object-cover grayscale contrast-[1.05] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#ECECE9] p-6 font-display text-lg text-[#0F0F0E]">
                    {project.title}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs text-[#5F5F5B]">
                <span>{project.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{project.year}</span>
              </div>

              <div className="mt-1.5 flex items-start justify-between gap-3">
                <h3 className="font-display text-xl font-medium text-[#0F0F0E] transition-colors group-hover:underline underline-offset-4">
                  {project.title}
                </h3>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0 text-[#5F5F5B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0F0F0E]"
                  aria-hidden="true"
                />
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[#5F5F5B]">{project.summary}</p>
            </button>
          ))}
        </div>
      </section>

      {/* About */}
      <section
        id="about"
        className="mx-auto max-w-6xl scroll-mt-20 border-t border-[rgba(15,15,14,0.1)] px-5 py-16 sm:px-8 sm:py-24"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.45rem)] font-medium tracking-tight text-[#0F0F0E]">
              About this space
            </h2>
          </div>
          <div className="space-y-4 text-base leading-[1.75] text-[#5F5F5B] lg:col-span-7">
            <p className="text-[#0F0F0E]/90">
              I enjoy turning messy ideas into calm, expressive products that feel effortless to use.
              Whether it&apos;s refining a typographic scale, tuning a subtle hover swing, or
              building a small creative experiment over coffee, the quiet details matter most.
            </p>
            <p>
              Notice the little monochrome mug swinging gently from the header? Click it anytime
              to visit the coffee corner.
            </p>
          </div>
        </div>
      </section>

      {/* Contact / Coffee Corner invite */}
      <section
        id="contact"
        className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-20 sm:px-8 sm:pb-24"
      >
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-[rgba(15,15,14,0.1)] bg-[#FFFFFF] p-8 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-medium tracking-tight text-[#0F0F0E] sm:text-3xl">
              Liked what you saw?
            </h2>
            <p className="mt-2 text-[15px] leading-relaxed text-[#5F5F5B]">
              Just dropping by means a lot. If you&apos;d like to fuel my next creative adventure,
              head over to the coffee corner.
            </p>
          </div>

          <a
            href="/buy-me-a-coffee"
            onClick={handleCoffeeLink}
            className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#0F0F0E] px-6 py-3 text-sm font-medium text-[#F6F6F4] whitespace-nowrap transition-colors hover:bg-[#2B2B28] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF]"
          >
            <span>Buy me a coffee</span>
          </a>
        </div>
      </section>

      {/* Project detail lightbox */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F0F0E]/65 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-[rgba(15,15,14,0.12)] bg-[#FFFFFF] shadow-xl animate-soft-rise"
          >
            <div className="relative aspect-[16/10] w-full bg-[#ECECE9]">
              <img
                src={selectedProject.imageUrl}
                alt={selectedProject.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover grayscale contrast-[1.05]"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project preview"
                className="absolute top-4 right-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#FFFFFF]/95 text-[#0F0F0E] shadow-sm transition-colors hover:bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#5F5F5B]">
                <span>{selectedProject.category}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedProject.role}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedProject.year}</span>
              </div>
              <h3
                id="project-modal-title"
                className="mt-2 font-display text-2xl font-medium text-[#0F0F0E]"
              >
                {selectedProject.title}
              </h3>
              <p className="mt-3 text-[15px] leading-[1.7] text-[#5F5F5B]">
                {selectedProject.detail}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
