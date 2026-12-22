"use client";

import { useEffect, useRef, useState } from "react";
import type { ServiceItemProps } from "@/types";

export type { ServiceItemProps };

export function ServiceItem({
  number,
  title,
  description,
  tags,
  thumb,
  thumbAlt,
  alignRight = false,
}: ServiceItemProps) {
  const cardRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <article
      ref={cardRef}
      className={`srv-card${alignRight ? " is-align-right" : ""}${
        visible ? " is-visible" : ""
      }`}
    >
      <div className="srv-card-inner">
        <div className="srv-card-left">
          <span className="srv-number srv-stagger srv-stagger-1">
            {number}
            <img
              className="srv-arrow"
              src="/assets/images/icons/service-three-arrow.svg"
              alt=""
              aria-hidden="true"
              width={18}
              height={18}
            />
          </span>

          <div className="srv-content">
            <h3 className="srv-title srv-stagger srv-stagger-2">{title}</h3>
            <p className="srv-description srv-stagger srv-stagger-3">
              {description}
            </p>
            <ul
              className="srv-tags srv-stagger srv-stagger-4"
              aria-label={`${title} technologies`}
            >
              {tags.map((tag) => (
                <li key={tag} className="srv-tag">
                  {tag}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="srv-media srv-stagger srv-stagger-media">
          <img
            src={thumb}
            alt={thumbAlt}
            width={1344}
            height={756}
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
    </article>
  );
}
