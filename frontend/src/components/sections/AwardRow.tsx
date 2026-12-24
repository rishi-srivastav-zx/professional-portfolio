"use client";

import { useState, type MouseEvent } from "react";
import type { AwardRowProps } from "@/types";
import "./awards.css";

export type { AwardRowProps };

export function AwardRow({
  number,
  organization,
  title,
  year,
  backgroundImage,
  current = false,
}: AwardRowProps) {
  const [hovered, setHovered] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      className={`feature-three-single${current ? " current" : ""} award-row-interactive`}
      data-aos="fade-up"
      data-aos-duration="1000"
      data-aos-delay="200"
      onMouseEnter={(e) => {
        handleMouseMove(e);
        setHovered(true);
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="feature-three-item award-row-grid">
        <span className="feature-three-text tw-text-605 fw-medium text-white tw-transition-3 award-col-num">
          {number}
        </span>
        <span className="feature-three-text tw-text-605 fw-medium text-white tw-transition-3 award-col-org">
          {organization}
        </span>
        <span className="feature-three-text tw-text-605 fw-medium text-white tw-transition-3 award-col-title">
          {title}
        </span>
        <span className="feature-three-text tw-text-605 fw-medium text-white tw-transition-3 award-col-year">
          {year}
        </span>
      </div>
      {backgroundImage ? (
        <div
          className={`award-hover-preview${hovered ? " is-visible" : ""}${
            backgroundImage.includes("dsom-mern-cert")
              ? " is-cert-landscape"
              : backgroundImage.includes("adxventure-internship-cert")
                ? " is-cert-portrait"
                : ""
          }`}
          style={{
            backgroundImage: `url("${backgroundImage}")`,
            transform: `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${hovered ? 1 : 0.92})`,
          }}
          aria-hidden="true"
        />
      ) : null}
    </div>
  );
}
