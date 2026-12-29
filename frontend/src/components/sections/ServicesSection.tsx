"use client";

import { useEffect, useRef, useState } from "react";
import { crmService } from "@/api/services/crm/crm.service";
import type { ServiceItem as CmsServiceItem } from "@/types/cms";
import { ServiceItem } from "./ServiceItem";
import "./services.css";

export function ServicesSection({
  initialServices = [],
  skipInitialFetch = false,
}: {
  initialServices?: CmsServiceItem[];
  skipInitialFetch?: boolean;
}) {
  const [services, setServices] = useState<CmsServiceItem[]>(initialServices);
  const [loading, setLoading] = useState(
    !skipInitialFetch && initialServices.length === 0,
  );
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);

  const loadServices = (showLoader = false) => {
    if (showLoader) setLoading(true);
    setError(null);
    return crmService
      .getPublicServices()
      .then((items) => {
        setServices(items);
      })
      .catch(() => {
        if (initialServices.length === 0) {
          setError("Unable to load services right now.");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    if (skipInitialFetch) return;
    void loadServices(initialServices.length === 0);
  }, []);

  // Mobile-only horizontal auto-sliding carousel (desktop >= 768px untouched)
  useEffect(() => {
    if (services.length <= 1) return;
    const list = listRef.current;
    if (!list) return;

    const mqMobile = window.matchMedia("(max-width: 767px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const getCards = () =>
      Array.from(list.querySelectorAll<HTMLElement>(".srv-card"));

    const scrollToCard = (index: number) => {
      const cards = getCards();
      const target = cards[index];
      if (!target) return;
      const offset =
        target.offsetLeft - (list.clientWidth - target.clientWidth) / 2;
      list.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
      setActiveIndex(index);
    };

    const onScroll = () => {
      if (!mqMobile.matches) return;
      const cards = getCards();
      if (cards.length === 0) return;
      const center = list.scrollLeft + list.clientWidth / 2;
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

    list.addEventListener("scroll", onScroll, { passive: true });
    list.addEventListener("touchstart", pause, { passive: true });
    list.addEventListener("touchend", resumeLater, { passive: true });
    list.addEventListener("pointerdown", pause, { passive: true });
    list.addEventListener("pointerup", resumeLater, { passive: true });

    let current = 0;
    const interval = window.setInterval(() => {
      if (!mqMobile.matches || mqReduced.matches || pausedRef.current) return;
      const cards = getCards();
      if (cards.length <= 1) return;
      current = (current + 1) % cards.length;
      scrollToCard(current);
    }, 3400);

    return () => {
      window.clearInterval(interval);
      if (resumeTimer) window.clearTimeout(resumeTimer);
      list.removeEventListener("scroll", onScroll);
      list.removeEventListener("touchstart", pause);
      list.removeEventListener("touchend", resumeLater);
      list.removeEventListener("pointerdown", pause);
      list.removeEventListener("pointerup", resumeLater);
    };
  }, [services.length]);

  const handleDotClick = (index: number) => {
    const list = listRef.current;
    if (!list) return;
    const cards = Array.from(list.querySelectorAll<HTMLElement>(".srv-card"));
    const target = cards[index];
    if (!target) return;
    const offset =
      target.offsetLeft - (list.clientWidth - target.clientWidth) / 2;
    list.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
    setActiveIndex(index);
  };

  return (
    <section
      id="services"
      className="srv-section"
      aria-label="Development services offered"
    >
      <div className="container tw-container-1800-px">
        <div ref={listRef} className="srv-list">
          {loading ? (
            <div className="text-center py-5 text-white">
              Loading services...
            </div>
          ) : error ? (
            <div className="text-center py-5 text-white">
              <p className="mb-2">{error}</p>
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={() => void loadServices()}
              >
                Retry
              </button>
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-5 text-white">
              No services available yet.
            </div>
          ) : (
            services.map((service) => (
              <ServiceItem
                key={service.id}
                number={service.number}
                title={service.title}
                description={service.description}
                tags={service.features}
                thumb={service.thumbnail}
                thumbAlt={service.thumbAlt || service.title}
                alignRight={service.alignRight}
              />
            ))
          )}
        </div>
        {!loading && services.length > 1 && (
          <div className="srv-mobile-dots" aria-label="Service slides">
            {services.map((service, index) => (
              <button
                key={service.id}
                type="button"
                className={`srv-mobile-dot${
                  index === activeIndex ? " is-active" : ""
                }`}
                onClick={() => handleDotClick(index)}
                aria-label={`View service ${index + 1}: ${service.title}`}
                aria-current={index === activeIndex ? "true" : undefined}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
