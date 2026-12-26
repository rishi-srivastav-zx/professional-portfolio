import { useEffect, useMemo, useState } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, Mail } from 'lucide-react';
import { Link } from '../lib/router';
import { usePageSeo } from '../lib/seo';
import { APPROACH_STEPS, SERVICES, TECH_GROUPS } from '../data/services';
import { HERO_VISUAL_ALT, HERO_VISUAL_IMAGE, PROJECTS } from '../data/projects';
import { SafeImage } from '../components/SafeImage';
import { ServiceVisual } from '../components/ServiceVisual';
import { TechIcon } from '../components/TechIcons';
import { Reveal } from '../components/Reveal';

export function ServicesPage() {
  const [activeServiceId, setActiveServiceId] = useState<string>(SERVICES[0].id);

  const structuredData = useMemo(
    () => ({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Web Development Services by Rishi Srivastav',
      itemListElement: SERVICES.map((service, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'Service',
          name: service.title,
          description: service.summary,
          provider: {
            '@type': 'Person',
            name: 'Rishi Srivastav',
            jobTitle: 'Full-Stack Web Developer',
          },
        },
      })),
    }),
    []
  );

  usePageSeo({
    title: 'Services — Rishi Srivastav | Full-Stack Web Developer',
    description:
      'Explore web development services by Rishi Srivastav: custom websites, full-stack apps, React & Next.js frontends, Node.js APIs, admin dashboards, redesigns, and SEO.',
    canonicalPath: '/services',
    ogImage: HERO_VISUAL_IMAGE,
    structuredData,
  });

  // Track which service section is currently in view for the quick index nav
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;

    const elements = SERVICES.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveServiceId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: 0.05 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToService = (id: string) => {
    setActiveServiceId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const getProjectBySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug);

  return (
    <div className="bg-[#FAF9F7]">
      {/* A. HERO SECTION */}
      <section className="mx-auto max-w-[1280px] px-5 pt-10 pb-16 sm:px-8 sm:pt-14 sm:pb-20 lg:px-12 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="font-mono text-[12px] font-medium tracking-[0.16em] uppercase text-[#C2410C]">
              WHAT I DO
            </p>
            <h1 className="mt-5 font-display text-[clamp(2.5rem,5vw,4.25rem)] font-semibold leading-[1.03] tracking-[-0.03em] text-[#18181B]">
              Turning Ideas Into Digital Experiences.
            </h1>
            <p className="mt-6 max-w-[52ch] text-[17px] leading-[1.65] text-[#47474E]">
              I build modern websites, powerful web applications and thoughtful digital experiences that help businesses and ideas move forward.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#18181B] px-6 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C] whitespace-nowrap"
              >
                <span>Discuss Your Project</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/work"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-[#CFCBC2] bg-transparent px-6 py-3 text-[14px] font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#F3F1EC] whitespace-nowrap"
              >
                <span>Explore My Work</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full overflow-hidden border border-[#E4E1DA] bg-[#F3F1EC]">
              <SafeImage
                src={HERO_VISUAL_IMAGE}
                alt={HERO_VISUAL_ALT}
                eager
                wrapperClassName="aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[420px]"
                className="transition-transform duration-700 ease-out hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>

        {/* Clean interactive service directory index below hero */}
        <div className="mt-14 border-t border-[#E4E1DA] pt-6 lg:mt-20">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <span className="text-[13px] font-medium text-[#66666E] whitespace-nowrap">
              Jump to a capability
            </span>
            <div
              role="tablist"
              aria-label="Service index"
              className="flex flex-wrap gap-x-5 gap-y-2"
            >
              {SERVICES.map((service) => {
                const active = activeServiceId === service.id;
                return (
                  <button
                    key={service.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => scrollToService(service.id)}
                    className={`inline-flex items-center gap-1.5 border-b pb-1 text-[13px] font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#C2410C] text-[#18181B]'
                        : 'border-transparent text-[#66666E] hover:border-[#CFCBC2] hover:text-[#18181B]'
                    }`}
                  >
                    <span className="font-mono text-[11px] tabular-nums text-[#C2410C]">
                      {service.number}
                    </span>
                    <span>{service.shortTitle}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* B. SERVICES OVERVIEW (01 - 08 Editorial Rows) */}
      <section
        id="services-overview"
        aria-labelledby="services-heading"
        className="border-t border-[#E4E1DA] bg-[#FFFFFF]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal className="flex flex-col justify-between gap-6 border-b border-[#E4E1DA] pb-12 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#C2410C]">Services Overview</p>
              <h2
                id="services-heading"
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#18181B]"
              >
                Eight focused ways I help turn requirements into dependable software.
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-[1.6] text-[#47474E]">
              Every engagement starts from clear scope, readable code, and responsive execution tailored to the product.
            </p>
          </Reveal>

          <div className="divide-y divide-[#E4E1DA]">
            {SERVICES.map((service, index) => {
              const reversed = index % 2 === 1;
              const relatedProject = service.relatedProjectSlugs
                .map(getProjectBySlug)
                .find(Boolean);

              return (
                <article
                  key={service.id}
                  id={service.id}
                  className="group scroll-mt-24 py-14 lg:py-20"
                >
                  <Reveal
                    className={`grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-12`}
                  >
                    {/* Index & Title Column */}
                    <div
                      className={`lg:col-span-5 ${
                        reversed ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-[13px] font-medium tabular-nums text-[#C2410C]">
                          {service.number}.
                        </span>
                        <h3 className="font-display text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[#18181B]">
                          {service.title}
                        </h3>
                      </div>

                      <p className="mt-4 max-w-[46ch] text-[16px] font-medium leading-[1.55] text-[#18181B]">
                        {service.summary}
                      </p>

                      <p className="mt-4 max-w-[50ch] text-[15px] leading-[1.7] text-[#47474E]">
                        {service.description}
                      </p>

                      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                        <Link
                          to={`/contact?service=${service.id}`}
                          className="inline-flex min-h-[42px] items-center gap-1.5 text-[14px] font-semibold text-[#18181B] underline decoration-[#C2410C] decoration-[1.5px] underline-offset-[6px] transition-colors hover:text-[#C2410C]"
                        >
                          <span>Discuss This Service</span>
                          <ArrowUpRight className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                        </Link>

                        {relatedProject && (
                          <Link
                            to={`/work/${relatedProject.slug}`}
                            className="inline-flex min-h-[42px] items-center gap-1.5 text-[13px] font-medium text-[#66666E] transition-colors hover:text-[#18181B]"
                          >
                            <span>Related: {relatedProject.title}</span>
                            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        )}
                      </div>
                    </div>

                    {/* Capabilities + Schematic Column */}
                    <div
                      className={`lg:col-span-7 ${
                        reversed ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-start">
                        <div className="md:col-span-7">
                          <h4 className="font-sans text-[12px] font-semibold tracking-[0.04em] text-[#66666E]">
                            Core capabilities
                          </h4>
                          <ul className="mt-4 divide-y divide-[#EFECE6] border-t border-b border-[#EFECE6]">
                            {service.capabilities.map((cap) => (
                              <li
                                key={cap}
                                className="flex items-center justify-between gap-4 py-2.5 text-[14px] leading-snug text-[#18181B]"
                              >
                                <span>{cap}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#66666E]">
                            <span className="font-medium text-[#47474E]">Tools:</span>
                            {service.tools.map((tool, i) => (
                              <span key={tool} className="inline-flex items-center gap-2">
                                <span>{tool}</span>
                                {i < service.tools.length - 1 && (
                                  <span aria-hidden="true" className="text-[#CFCBC2]">
                                    ·
                                  </span>
                                )}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="md:col-span-5">
                          <ServiceVisual type={service.visualType} />
                        </div>
                      </div>
                    </div>
                  </Reveal>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* C. MY DEVELOPMENT APPROACH */}
      <section
        id="approach"
        aria-labelledby="approach-heading"
        className="border-t border-[#E4E1DA] bg-[#FAF9F7]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal className="max-w-2xl">
            <p className="text-[13px] font-medium text-[#C2410C]">My Development Approach</p>
            <h2
              id="approach-heading"
              className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#18181B]"
            >
              A clear, steady process from first conversation to launch.
            </h2>
          </Reveal>

          {/* Sequential timeline */}
          <div className="mt-14 lg:mt-20">
            {/* Desktop connecting rule */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="hidden lg:block absolute top-[18px] left-0 right-0 h-px bg-[#E4E1DA]"
              />

              <ol className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-5 lg:gap-6">
                {APPROACH_STEPS.map((step, index) => (
                  <li key={step.number} className="relative">
                    <Reveal delay={(index % 3) as 0 | 1 | 2}>
                      <div className="flex items-center gap-3">
                        <span className="relative z-10 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[#18181B] bg-[#FAF9F7] font-mono text-[12px] font-medium tabular-nums text-[#18181B]">
                          {step.number}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-px flex-1 bg-[#E4E1DA] lg:hidden"
                        />
                      </div>

                      <h3 className="mt-5 font-display text-[21px] font-semibold tracking-[-0.02em] text-[#18181B]">
                        {step.title}
                      </h3>
                      <p className="mt-2.5 text-[15px] font-medium leading-[1.5] text-[#18181B]">
                        {step.description}
                      </p>
                      <p className="mt-2 text-[14px] leading-[1.6] text-[#66666E]">
                        {step.detail}
                      </p>
                    </Reveal>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* D. TECHNOLOGIES & TOOLS */}
      <section
        id="technologies"
        aria-labelledby="tech-heading"
        className="border-t border-[#E4E1DA] bg-[#F3F1EC]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal className="flex flex-col justify-between gap-6 pb-12 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#C2410C]">Technologies & Tools</p>
              <h2
                id="tech-heading"
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#18181B]"
              >
                Modern web stack chosen for reliability and clarity.
              </h2>
            </div>
            <p className="max-w-sm text-[15px] leading-[1.6] text-[#47474E]">
              Core technologies I work with across frontend interfaces, APIs, databases, and deployment workflows.
            </p>
          </Reveal>

          <div className="divide-y divide-[#DDD9D0] border-t border-b border-[#DDD9D0]">
            {TECH_GROUPS.map((group) => (
              <Reveal
                key={group.category}
                className="grid grid-cols-1 gap-6 py-9 lg:grid-cols-12 lg:items-center lg:gap-8"
              >
                <div className="lg:col-span-4">
                  <h3 className="font-display text-[20px] font-semibold tracking-[-0.015em] text-[#18181B]">
                    {group.category}
                  </h3>
                  <p className="mt-1.5 text-[14px] leading-[1.55] text-[#66666E]">
                    {group.description}
                  </p>
                </div>

                <ul className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 md:grid-cols-5 lg:col-span-8">
                  {group.items.map((tech) => (
                    <li
                      key={tech.id}
                      className="group flex items-center gap-3 py-1 text-[14px] font-medium text-[#18181B]"
                    >
                      <TechIcon
                        id={tech.id}
                        className="h-5 w-5 shrink-0 text-[#47474E] transition-colors duration-150 group-hover:text-[#C2410C]"
                      />
                      <span className="truncate">{tech.name}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* E. SELECTED WORK / RELATED PROJECTS */}
      <section
        id="selected-work"
        aria-labelledby="work-heading"
        className="border-t border-[#E4E1DA] bg-[#FAF9F7]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="text-[13px] font-medium text-[#C2410C]">Selected Work</p>
              <h2
                id="work-heading"
                className="mt-3 font-display text-[clamp(2rem,3.6vw,3rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#18181B]"
              >
                Projects connected to these capabilities.
              </h2>
            </div>

            <Link
              to="/work"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[14px] font-semibold text-[#18181B] underline decoration-[#CFCBC2] underline-offset-[6px] transition-colors hover:text-[#C2410C] hover:decoration-[#C2410C] whitespace-nowrap shrink-0"
            >
              <span>View All Work</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <p className="mt-4 max-w-2xl text-[14px] leading-[1.6] text-[#66666E]">
            Representative architecture previews illustrating how frontend systems, REST APIs, dashboards, and redesigns come together in practice.
          </p>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
            {PROJECTS.map((project, index) => {
              const isFeatured = index === 0;
              return (
                <Reveal
                  key={project.slug}
                  delay={(index % 3) as 0 | 1 | 2}
                  className={isFeatured ? 'lg:col-span-12' : 'lg:col-span-6'}
                >
                  <article className="group border border-[#E4E1DA] bg-[#FFFFFF] transition-colors duration-200 hover:border-[#CFCBC2]">
                    {isFeatured ? (
                      <div className="grid grid-cols-1 lg:grid-cols-12 lg:items-stretch">
                        <Link
                          to={`/work/${project.slug}`}
                          className="block lg:col-span-7 overflow-hidden"
                        >
                          <SafeImage
                            src={project.thumbnail}
                            alt={project.thumbnailAlt}
                            wrapperClassName="aspect-[16/10] w-full lg:h-full"
                            className="transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                          />
                        </Link>
                        <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-5 lg:p-10">
                          <div>
                            <p className="text-[12px] font-medium text-[#66666E]">
                              {project.category} <span aria-hidden="true">·</span>{' '}
                              {project.scopeNote}
                            </p>
                            <h3 className="mt-3 font-display text-[clamp(1.5rem,2.4vw,2rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[#18181B]">
                              <Link
                                to={`/work/${project.slug}`}
                                className="transition-colors hover:text-[#C2410C]"
                              >
                                {project.title}
                              </Link>
                            </h3>
                            <p className="mt-4 text-[15px] leading-[1.65] text-[#47474E]">
                              {project.summary}
                            </p>
                          </div>

                          <div className="mt-8 border-t border-[#EFECE6] pt-5">
                            <p className="text-[13px] text-[#66666E]">
                              {project.stack.join(' · ')}
                            </p>
                            <Link
                              to={`/work/${project.slug}`}
                              className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#18181B] transition-colors hover:text-[#C2410C]"
                            >
                              <span>Inspect Architecture</span>
                              <ArrowUpRight className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex h-full flex-col">
                        <Link to={`/work/${project.slug}`} className="block overflow-hidden">
                          <SafeImage
                            src={project.thumbnail}
                            alt={project.thumbnailAlt}
                            wrapperClassName="aspect-[16/10] w-full"
                            className="transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                          />
                        </Link>
                        <div className="flex flex-1 flex-col justify-between p-7 sm:p-8">
                          <div>
                            <p className="text-[12px] font-medium text-[#66666E]">
                              {project.category} <span aria-hidden="true">·</span>{' '}
                              {project.scopeNote}
                            </p>
                            <h3 className="mt-3 font-display text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#18181B]">
                              <Link
                                to={`/work/${project.slug}`}
                                className="transition-colors hover:text-[#C2410C]"
                              >
                                {project.title}
                              </Link>
                            </h3>
                            <p className="mt-3 text-[15px] leading-[1.6] text-[#47474E]">
                              {project.summary}
                            </p>
                          </div>
                          <div className="mt-6 border-t border-[#EFECE6] pt-4">
                            <p className="text-[13px] text-[#66666E]">
                              {project.stack.slice(0, 4).join(' · ')}
                            </p>
                            <Link
                              to={`/work/${project.slug}`}
                              className="mt-3 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#18181B] transition-colors hover:text-[#C2410C]"
                            >
                              <span>Inspect Architecture</span>
                              <ArrowUpRight className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )}
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* F. FINAL CTA SECTION */}
      <section
        aria-labelledby="cta-heading"
        className="border-t border-[#E4E1DA] bg-[#FFFFFF]"
      >
        <div className="mx-auto max-w-[1280px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
          <Reveal className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-[13px] font-medium text-[#C2410C]">Next Step</p>
              <h2
                id="cta-heading"
                className="mt-4 max-w-3xl font-display text-[clamp(2.1rem,4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#18181B]"
              >
                Have an idea? Let&apos;s build something meaningful.
              </h2>
              <p className="mt-5 max-w-[56ch] text-[17px] leading-[1.65] text-[#47474E]">
                Whether you need a new website, a custom web application or improvements to an existing product, let&apos;s discuss what we can create together.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-stretch xl:flex-row xl:justify-end">
              <Link
                to="/contact"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm bg-[#18181B] px-6 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C] whitespace-nowrap"
              >
                <span>Start a Conversation</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="mailto:rishisrivastav4343@gmail.com"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-sm border border-[#CFCBC2] px-6 py-3 text-[14px] font-medium text-[#18181B] transition-colors hover:border-[#18181B] hover:bg-[#F3F1EC] whitespace-nowrap"
              >
                <Mail className="h-4 w-4 text-[#C2410C]" aria-hidden="true" />
                <span>Contact Me</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
