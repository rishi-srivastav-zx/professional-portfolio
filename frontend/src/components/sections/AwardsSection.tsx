"use client";

import { useEffect, useRef, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import type { ExperienceItem } from "@/types/cms";
import { AwardRow } from "./AwardRow";

export function AwardsSection({
  initialExperiences = [],
  skipInitialFetch = false,
}: {
  initialExperiences?: ExperienceItem[];
  skipInitialFetch?: boolean;
}) {
  const [items, setItems] = useState<ExperienceItem[]>(initialExperiences);
  const [loading, setLoading] = useState(
    !skipInitialFetch && initialExperiences.length === 0,
  );
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const loadExperiences = (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError(null);
    return crmService
      .getPublicExperiences()
      .then((rows) => {
        setItems(rows);
      })
      .catch(() => {
        if (initialExperiences.length === 0) {
          setError("Unable to load experience right now.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (skipInitialFetch) return;
    void loadExperiences(initialExperiences.length === 0);
  }, []);

  // Mobile-only horizontal auto-sliding carousel (desktop >= 768px untouched)
  useEffect(() => {
    if (items.length <= 1) return;
    const track = trackRef.current;
    if (!track) return;

    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getCards = () =>
      Array.from(track.querySelectorAll<HTMLElement>(".feature-three-single"));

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
    }, 3500);

    return () => {
      window.clearInterval(interval);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("touchstart", pause);
      track.removeEventListener("touchend", resumeLater);
      track.removeEventListener("pointerdown", pause);
      track.removeEventListener("pointerup", resumeLater);
    };
  }, [items.length]);

  const handleDotClick = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(
      track.querySelectorAll<HTMLElement>(".feature-three-single")
    );
    const target = cards[index];
    if (!target) return;
    const offset =
      target.offsetLeft - (track.clientWidth - target.clientWidth) / 2;
    track.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <div id="experience" className="feature-three-area py-120 position-relative z-1">
      <div className="container tw-container-1800-px">
        <div className="row">
          <div className="col-xl-12">
            <div ref={trackRef} className="feature-three-wrapper hover__widget">
              {loading ? (
                <div className="text-center py-5 text-white">
                  Loading experience...
                </div>
              ) : error ? (
                <div className="text-center py-5 text-white">
                  <p className="mb-2">{error}</p>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-light"
                    onClick={() => void loadExperiences()}
                  >
                    Retry
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="text-center py-5 text-white">
                  No experience entries yet.
                </div>
              ) : (
                items.map((item) => (
                  <AwardRow
                    key={item.id}
                    number={item.number}
                    organization={item.organization}
                    title={item.title}
                    year={item.year}
                    backgroundImage={item.backgroundImage}
                    current={item.isCurrent}
                  />
                ))
              )}
            </div>
            {!loading && items.length > 1 && (
              <div
                className="award-mobile-dots"
                aria-label="Experience slides"
              >
                {items.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`award-mobile-dot${
                      index === activeIndex ? " is-active" : ""
                    }`}
                    onClick={() => handleDotClick(index)}
                    aria-label={`View experience ${index + 1}: ${item.title}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
