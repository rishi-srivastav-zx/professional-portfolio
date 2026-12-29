import Link from "next/link";
import type { PortfolioCardProps } from "@/types";

export interface ExtendedPortfolioCardProps extends PortfolioCardProps {
  slug?: string;
}

export type { PortfolioCardProps };

export function PortfolioCard({
  title,
  tags,
  thumb,
  liveUrl,
  githubUrl,
  slug,
}: ExtendedPortfolioCardProps) {
  const internalHref = slug ? `/projects/${slug}` : null;
  const targetUrl =
    internalHref || liveUrl?.trim() || githubUrl?.trim() || "/projects";
  const isExternal = !internalHref && /^https?:\/\//i.test(targetUrl);

  const renderAnchor = (
    children: React.ReactNode,
    className?: string,
    ariaLabel?: string,
  ) =>
    isExternal ? (
      <a
        className={className}
        href={targetUrl}
        target="_blank"
        rel="noreferrer noopener"
        aria-label={ariaLabel}
      >
        {children}
      </a>
    ) : (
      <Link className={className} href={targetUrl} aria-label={ariaLabel}>
        {children}
      </Link>
    );

  return (
    <div className="portfolio-three-item tw-rounded-lg tw-mb-705 portfolio-wrapper">
      <div className="portfolio-three-wrap d-flex justify-content-between flex-wrap row-gap-2">
        <div className="tw-mb-6">
          <div>
            <h2 className="tw-text-605 fw-medium tw-mb-4">
              {renderAnchor(title, "hover-text-main-two-600")}
            </h2>
          </div>
          {tags.length > 0 ? (
            <div className="portfolio-three-list portfolio-list">
              <ul className="d-flex tw-gap-205 flex-wrap">
                {tags.map((tag) => (
                  <li key={tag}>
                    {renderAnchor(
                      tag,
                      "text-uppercase text-heading fw-medium position-relative z-1 hover-bg-main-two-600 hover-border-main-two-600 hover-text-white tw-transition-3",
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        <div>
          <div className="portfolio-three-button">
            {renderAnchor(
              <i className="ph ph-arrow-up-right" aria-hidden="true"></i>,
              "portfolio-three-btn tw-w-8 tw-h-8 lh-1 d-inline-flex justify-content-center align-items-center text-heading rounded-circle hover-bg-main-two-600 hover-text-white",
              `View ${title}`,
            )}
          </div>
        </div>
      </div>
      <div
        className="portfolio-thumb not-hide-cursor fw-bold mb-0 tw-rounded-lg"
        data-cursor="View"
      >
        {renderAnchor(
          <img
            className="w-100 tw-rounded-lg"
            src={thumb}
            alt={title}
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
          />,
          "d-block cursor-hide tw-rounded-lg",
        )}
      </div>
    </div>
  );
}
