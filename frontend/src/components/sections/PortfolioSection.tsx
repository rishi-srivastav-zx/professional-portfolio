"use client";

import { useEffect, useRef, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import { PROFILE } from "@/lib";
import type { ProjectItem } from "@/types/cms";
import { PortfolioCard } from "./PortfolioCard";

export function PortfolioSection({
  initialProjects = [],
}: {
  initialProjects?: ProjectItem[];
}) {
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [loading, setLoading] = useState(initialProjects.length === 0);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const loadProjects = (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError(null);
    return crmService
      .getPublicProjects()
      .then((items) => {
        if (items.length > 0 || initialProjects.length === 0) {
          setProjects(items);
        }
      })
      .catch(() => {
        if (initialProjects.length === 0) {
          setError("Unable to load projects right now.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    void loadProjects(initialProjects.length === 0);
  }, []);

  // Mobile-only horizontal auto-sliding carousel (desktop >= 768px untouched)
  useEffect(() => {
    if (projects.length <= 1) return;
    const track = trackRef.current;
    if (!track) return;

    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getCards = () =>
      Array.from(track.querySelectorAll<HTMLElement>(".portfolio-three-item"));

    const scrollToCard = (index: number) => {
      const cards = getCards();
      const target = cards[index];
      if (!target) return;
      const offset =
        target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
      track.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
      setActiveIndex(index);
    };

    const onScroll = () => {
      if (!mqMobile.matches) return;
      const cards = getCards();
      if (cards.length === 0) return;
      const center = track.scrollLeft + track.clientWidth / 2;
      let nearest = 0;
      let minDist = Infinity;
      cards.forEach((card, i) => {
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const dist = Math.abs(cardCenter - center);
        if (dist < minDist) {
          minDist = dist;
          nearest = i;
        }
      });
      setActiveIndex(nearest);
    };

    let resumeTimer: number | undefined;
    const pause = () => {
      pausedRef.current = true;
      if (resumeTimer) window.clearTimeout(resumeTimer);
    };
    const resumeLater = () => {
      if (resumeTimer) window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => {
        pausedRef.current = false;
      }, 4000);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("touchstart", pause, { passive: true });
    track.addEventListener("touchend", resumeLater, { passive: true });
    track.addEventListener("pointerdown", pause, { passive: true });
    track.addEventListener("pointerup", resumeLater, { passive: true });

    let current = 0;
    const interval = window.setInterval(() => {
      if (!mqMobile.matches || mqReduced.matches || pausedRef.current) return;
      const cards = getCards();
      if (cards.length <= 1) return;
      current = (current + 1) % cards.length;
      scrollToCard(current);
    }, 3600);

    return () => {
      window.clearInterval(interval);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("touchend", resumeLater);
      track.removeEventListener("pointerdown", pause);
      track.removeEventListener("pointerup", resumeLater);
    };
  }, [projects.length]);

  const handleDotClick = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".portfolio-three-item")
    );
    const target = cards[index];
    if (!target) return;
    const offset =
      target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
    track.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <section
      id="portfolio"
      className="portfolio-three-area py-120 position-relative z-1"
    >
      <div className="portfolio-three-shape position-absolute top-0 z-n1">
        <h3 className="portfolio-three-shape-title">works</h3>
      </div>
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div
              ref={trackRef}
              className="portfolio-three-wrapper d-flex justify-content-between flex-wrap align-items-start position-relative z-1"
            >
              {loading ? (
                <div className="w-100 text-center py-5 text-heading">
                  Loading projects...
                </div>
              ) : error ? (
                <div className="w-100 text-center py-5 text-heading">
                  <p className="mb-2">{error}</p>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={() => void loadProjects()}
                  >
                    Retry
                  </button>
                </div>
              ) : projects.length === 0 ? (
                <div className="w-100 text-center py-5 text-heading">
                  No published projects available yet.
                </div>
              ) : (
                projects.map((project) => (
                  <PortfolioCard
                    key={project.id}
                    slug={project.slug}
                    title={project.title}
                    tags={project.technologies}
                    thumb={project.thumbnail}
                    liveUrl={project.liveUrl}
                    githubUrl={project.githubUrl}
                  />
                ))
              )}
              <div className="about-three-counter portfolio-three-counter d-inline-block position-absolute bottom-0 start-0">
                <div className="tw-hover-btn-wrapper d-inline-block">
                  <a
                    className="tw-btn-circle tw-hover-btn-item tw-hover-btn tw-w-160-px tw-h-160-px lh-1 d-inline-flex justify-content-center align-items-center rounded-circle position-relative overflow-hidden"
                    href={PROFILE.contact.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="d-flex flex-column justify-content-center">
                      <span className="text-heading fw-bold tw-transition-3 tw-text-2xl fw-semibold">
                        View Full <br />
                        Portfolio <i className="ph ph-arrow-up-right"></i>
                      </span>
                    </span>
                    <i className="tw-btn-circle-dot bg-main-two-600"></i>
                  </a>
                </div>
              </div>
            </div>
            {!loading && projects.length > 1 && (
              <div
                className="portfolio-mobile-dots d-md-none"
                aria-label="Project slides"
              >
                {projects.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    className={`portfolio-mobile-dot${
                      index === activeIndex ? " is-active" : ""
                    }`}
                    onClick={() => handleDotClick(index)}
                    aria-label={`View project ${index + 1}: ${project.title}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                  />
                ))}
              </div>
            )}
            <div className="portfolio-mobile-cta d-md-none">
              <a
                href={PROFILE.contact.portfolioUrl}
                target="_blank"
                rel="noreferrer"
              >
                View Full Portfolio <i className="ph ph-arrow-up-right"></i>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
