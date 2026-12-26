import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from '../lib/router';
import { usePageSeo } from '../lib/seo';
import { PROJECTS } from '../data/projects';
import { SERVICES } from '../data/services';
import { SafeImage } from '../components/SafeImage';

interface ProjectDetailPageProps {
  slug: string;
}

export function ProjectDetailPage({ slug }: ProjectDetailPageProps) {
  const project = PROJECTS.find((p) => p.slug === slug);

  usePageSeo({
    title: project
      ? `${project.title} — Rishi Srivastav`
      : 'Project Not Found — Rishi Srivastav',
    description: project
      ? project.summary
      : 'The requested portfolio project could not be found.',
    canonicalPath: project ? `/work/${project.slug}` : '/work',
    ogImage: project?.thumbnail,
  });

  if (!project) {
    return (
      <section className="mx-auto max-w-[1280px] px-5 py-24 sm:px-8 lg:px-12">
        <p className="text-[13px] font-medium text-[#C2410C]">Work</p>
        <h1 className="mt-3 font-display text-[36px] font-semibold text-[#18181B]">
          Project not found.
        </h1>
        <p className="mt-4 text-[16px] text-[#47474E]">
          The requested showcase entry does not exist or may have moved.
        </p>
        <Link
          to="/work"
          className="mt-8 inline-flex min-h-[46px] items-center gap-2 rounded-sm bg-[#18181B] px-5 py-2.5 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Work</span>
        </Link>
      </section>
    );
  }

  const relatedServices = SERVICES.filter((s) => project.serviceIds.includes(s.id));

  return (
    <article className="bg-[#FAF9F7]">
      <div className="mx-auto max-w-[1280px] px-5 pt-10 pb-20 sm:px-8 sm:pt-14 lg:px-12 lg:pb-28">
        <Link
          to="/work"
          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#66666E] transition-colors hover:text-[#18181B]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to Selected Work</span>
        </Link>

        <div className="mt-8 max-w-3xl">
          <p className="text-[13px] font-medium text-[#C2410C]">
            {project.category} <span aria-hidden="true">·</span> {project.scopeNote}
          </p>
          <h1 className="mt-3 font-display text-[clamp(2.25rem,4.4vw,3.5rem)] font-semibold leading-[1.06] tracking-[-0.03em] text-[#18181B]">
            {project.title}
          </h1>
          <p className="mt-5 text-[17px] leading-[1.65] text-[#47474E]">
            {project.description}
          </p>
        </div>

        <div className="mt-10 border border-[#E4E1DA] bg-[#FFFFFF]">
          <SafeImage
            src={project.thumbnail}
            alt={project.thumbnailAlt}
            eager
            wrapperClassName="aspect-[16/9] w-full max-h-[600px]"
          />
        </div>

        <div className="mt-14 grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="font-display text-[24px] font-semibold tracking-[-0.02em] text-[#18181B]">
              Architecture & Implementation
            </h2>
            <div className="mt-6 divide-y divide-[#E4E1DA] border-t border-b border-[#E4E1DA]">
              {project.architecture.map((layer) => (
                <div key={layer.label} className="py-6">
                  <h3 className="text-[15px] font-semibold text-[#18181B]">{layer.label}</h3>
                  <p className="mt-2 text-[15px] leading-[1.65] text-[#47474E]">
                    {layer.detail}
                  </p>
                </div>
              ))}
            </div>

            <h2 className="mt-12 font-display text-[24px] font-semibold tracking-[-0.02em] text-[#18181B]">
              Key Highlights
            </h2>
            <ul className="mt-5 divide-y divide-[#E4E1DA] border-t border-b border-[#E4E1DA]">
              {project.highlights.map((item) => (
                <li key={item} className="py-3.5 text-[15px] text-[#18181B]">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="lg:col-span-5">
            <div className="border border-[#E4E1DA] bg-[#FFFFFF] p-7 sm:p-8">
              <h2 className="text-[13px] font-semibold text-[#66666E]">Technologies Used</h2>
              <p className="mt-3 text-[15px] leading-[1.7] text-[#18181B]">
                {project.stack.join(' · ')}
              </p>

              <div className="mt-8 border-t border-[#E4E1DA] pt-6">
                <h2 className="text-[13px] font-semibold text-[#66666E]">Connected Services</h2>
                <ul className="mt-3 space-y-2.5">
                  {relatedServices.map((service) => (
                    <li key={service.id}>
                      <Link
                        to={`/services#${service.id}`}
                        className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#18181B] transition-colors hover:text-[#C2410C]"
                      >
                        <span className="font-mono text-[11px] tabular-nums text-[#C2410C]">
                          {service.number}
                        </span>
                        <span>{service.title}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-[#E4E1DA] pt-6">
                <Link
                  to={`/contact?service=${relatedServices[0]?.id ?? 'full-stack-web-development'}`}
                  className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-sm bg-[#18181B] px-5 py-3 text-[14px] font-medium text-[#FAF9F7] transition-colors hover:bg-[#C2410C]"
                >
                  <span>Discuss a Similar Build</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </article>
  );
}
