import type { PortfolioCardProps } from "@/types";

export type { PortfolioCardProps };

export function PortfolioCard({
  title,
  tags,
  thumb,
  liveUrl,
  githubUrl,
}: PortfolioCardProps) {
  const targetUrl = liveUrl?.trim() || githubUrl?.trim() || "#portfolio";
  const isExternal = /^https?:\/\//i.test(targetUrl);
  const linkProps = isExternal
    ? { target: "_blank" as const, rel: "noreferrer" }
    : {};

  return (
    <div className="portfolio-three-item tw-rounded-lg tw-mb-705 portfolio-wrapper">
      <div className="portfolio-three-wrap d-flex justify-content-between flex-wrap row-gap-2">
        <div className="tw-mb-6">
          <div>
            <h2 className="tw-text-605 fw-medium tw-mb-4">
              <a
                className="hover-text-main-two-600"
                href={targetUrl}
                {...linkProps}
              >
                {title}
              </a>
            </h2>
          </div>
          {tags.length > 0 ? (
            <div className="portfolio-three-list portfolio-list">
              <ul className="d-flex tw-gap-205 flex-wrap">
                {tags.map((tag) => (
                  <li key={tag}>
                    <a
                      className="text-uppercase text-heading fw-medium position-relative z-1 hover-bg-main-two-600 hover-border-main-two-600 hover-text-white tw-transition-3"
                      href={targetUrl}
                      {...linkProps}
                    >
                      {tag}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div>
          <div className="portfolio-three-button">
            <a
              className="portfolio-three-btn tw-w-8 tw-h-8 lh-1 d-inline-flex justify-content-center align-items-center text-heading rounded-circle hover-bg-main-two-600 hover-text-white"
              href={targetUrl}
              {...linkProps}
              aria-label={`View ${title}`}
            >
              <i className="ph ph-arrow-up-right"></i>
            </a>
          </div>
        </div>
      </div>
      <div
        className="portfolio-thumb not-hide-cursor fw-bold mb-0 tw-rounded-lg"
        data-cursor="View"
      >
        <a
          className="d-block cursor-hide tw-rounded-lg"
          href={targetUrl}
          {...linkProps}
        >
          <img className="w-100 tw-rounded-lg" src={thumb} alt={title} />
        </a>
      </div>
    </div>
  );
}
