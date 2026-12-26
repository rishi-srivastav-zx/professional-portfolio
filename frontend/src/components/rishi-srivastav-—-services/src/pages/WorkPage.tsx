import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from '../lib/router';
import { usePageSeo } from '../lib/seo';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { SafeImage } from '../components/SafeImage';
import { Reveal } from '../components/Reveal';

const FILTER_OPTIONS = [
  { id: 'all', label: 'All Projects' },
  { id: 'full-stack-web-development', label: 'Full-Stack' },
  { id: 'admin-dashboard-cms', label: 'Dashboards & CMS' },
  { id: 'website-redesign-ui', label: 'Redesign & Web' },
];

export function WorkPage() {
  const [filter, setFilter] = useState<string>('all');

  usePageSeo({
    title: 'Selected Work — Rishi Srivastav | Web Development Portfolio',
    description:
      'Representative full-stack web applications, custom admin dashboards, CMS systems, and responsive website redesigns by Rishi Srivastav.',
    canonicalPath: '/work',
  });

  const filteredProjects =
    filter === 'all'
      ? PROJECTS
      : PROJECTS.filter((p) => p.serviceIds.includes(filter));

  return (
    <div className="bg-[#FAF9F7]">
      <section className="mx-auto max-w-[1280px] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 lg:px-12 lg:pt-20 lg:pb-24">
        <div className="max-w-3xl">
          <p className="text-[13px] font-medium text-[#C2410C]">Selected Work</p>
          <h1 className="mt-4 font-display text-[clamp(2.35rem,4.6vw,3.75rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#18181B]">
            Representative builds across web engineering.
          </h1>
          <p className="mt-5 max-w-[58ch] text-[17px] leading-[1.65] text-[#47474E]">
            Architecture-focused showcases illustrating full-stack applications, internal admin dashboards, and responsive website redesigns.
          </p>
        </div>

        {/* Interactive filter control */}
        <div className="mt-10 flex flex-wrap gap-2 border-b border-[#E4E1DA] pb-6">
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setFilter(option.id)}
                className={`min-h-[40px] rounded-sm px-4 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#18181B] text-[#FAF9F7]'
                    : 'bg-[#F3F1EC] text-[#47474E] hover:text-[#18181B]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2 lg:gap-8">
          {filteredProjects.map((project, idx) => (
            <Reveal
              key={project.slug}
              delay={(idx % 2) as 0 | 1}
              className={idx === 0 && filter === 'all' ? 'md:col-span-2' : ''}
            >
              <article className="group h-full border border-[#E4E1DA] bg-[#FFFFFF] transition-colors hover:border-[#CFCBC2]">
                <Link to={`/work/${project.slug}`} className="block overflow-hidden">
                  <SafeImage
                    src={project.thumbnail}
                    alt={project.thumbnailAlt}
                    wrapperClassName={
                      idx === 0 && filter === 'all'
                        ? 'aspect-[16/9] w-full max-h-[520px]'
                        : 'aspect-[16/10] w-full'
                    }
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                </Link>
                <div className="p-7 sm:p-9">
                  <p className="text-[12px] font-medium text-[#66666E]">
                    {project.category} <span aria-hidden="true">·</span> {project.scopeNote}
                  </p>
                  <h2 className="mt-3 font-display text-[24px] font-semibold tracking-[-0.02em] text-[#18181B]">
                    <Link
                      to={`/work/${project.slug}`}
                      className="transition-colors hover:text-[#C2410C]"
                    >
                      {project.title}
                    </Link>
                  </h2>
                  <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-[#47474E]">
                    {project.summary}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EFECE6] pt-5">
                    <span className="text-[13px] text-[#66666E]">
                      {project.stack.join(' · ')}
                    </span>
                    <Link
                      to={`/work/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#18181B] transition-colors hover:text-[#C2410C]"
                    >
                      <span>View Details</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Service links */}
        <div className="mt-20 border-t border-[#E4E1DA] pt-12 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-[22px] font-semibold text-[#18181B]">
              Looking for a specific capability?
            </h2>
            <p className="mt-1.5 text-[15px] text-[#47474E]">
              Explore all {SERVICES.length} services covering frontend, backend, dashboards, redesigns, and SEO.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-sm bg-[#18181B] px-6 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C] whitespace-nowrap shrink-0"
          >
            <span>Explore Services</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
