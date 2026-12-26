import { ArrowRight } from 'lucide-react';
import { Link } from '../lib/router';
import { usePageSeo } from '../lib/seo';
import { TECH_GROUPS } from '../data/services';
import { HERO_VISUAL_ALT, HERO_VISUAL_IMAGE } from '../data/projects';
import { SafeImage } from '../components/SafeImage';
import { TechIcon } from '../components/TechIcons';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Clarity over complexity',
    description:
      'Good software feels straightforward to the person using it and readable to the developer maintaining it later.',
  },
  {
    number: '02',
    title: 'Structure from the start',
    description:
      'Data models, component boundaries, responsive spacing, and semantic markup are planned upfront rather than patched at the end.',
  },
  {
    number: '03',
    title: 'Honest, practical craft',
    description:
      'Choosing proven web technologies that fit the problem instead of adding unnecessary layers or visual gimmicks.',
  },
];

export function AboutPage() {
  usePageSeo({
    title: 'About — Rishi Srivastav | Full-Stack Web Developer',
    description:
      'Learn about Rishi Srivastav, engineering principles, and the core web technologies used to build modern websites and full-stack applications.',
    canonicalPath: '/about',
  });

  return (
    <div className="bg-[#FAF9F7]">
      <section className="mx-auto max-w-[1280px] px-5 pt-12 pb-20 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20 lg:pb-28">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-[13px] font-medium text-[#C2410C]">About</p>
            <h1 className="mt-4 font-display text-[clamp(2.35rem,4.6vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#18181B]">
              Focused on thoughtful web engineering.
            </h1>
            <p className="mt-6 max-w-[54ch] text-[16px] leading-[1.7] text-[#47474E]">
              I&apos;m Rishi Srivastav, a web developer working across frontend interfaces, backend APIs, relational and document databases, and modern deployment workflows.
            </p>
            <p className="mt-4 max-w-[54ch] text-[16px] leading-[1.7] text-[#47474E]">
              My focus is helping turn early ideas and existing websites into clean, responsive, maintainable digital products—paying equal attention to how the interface reads and how the underlying system holds together.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/services"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#18181B] px-6 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C]"
              >
                <span>View Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-sm border border-[#CFCBC2] px-6 py-3 text-[14px] font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#F3F1EC]"
              >
                <span>Get in Touch</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="h-full border border-[#E4E1DA] bg-[#F3F1EC]">
              <SafeImage
                src={HERO_VISUAL_IMAGE}
                alt={HERO_VISUAL_ALT}
                wrapperClassName="aspect-[4/3] w-full lg:h-full"
              />
            </div>
          </div>
        </div>

        <div className="mt-20 border-t border-[#E4E1DA] pt-16">
          <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-[#18181B]">
            How I approach engineering
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div key={principle.number} className="border-t border-[#CFCBC2] pt-5">
                <span className="font-mono text-[12px] tabular-nums text-[#C2410C]">
                  {principle.number}
                </span>
                <h3 className="mt-3 font-display text-[20px] font-semibold text-[#18181B]">
                  {principle.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.65] text-[#47474E]">
                  {principle.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 border-t border-[#E4E1DA] pt-16">
          <h2 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-[#18181B]">
            Core Technologies
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {TECH_GROUPS.map((group) => (
              <div key={group.category} className="border-t border-[#E4E1DA] pt-5">
                <h3 className="text-[14px] font-semibold text-[#18181B]">{group.category}</h3>
                <ul className="mt-4 space-y-2.5">
                  {group.items.map((tech) => (
                    <li key={tech.id} className="flex items-center gap-2.5 text-[14px] text-[#47474E]">
                      <TechIcon id={tech.id} className="h-4 w-4 text-[#18181B]" />
                      <span>{tech.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
