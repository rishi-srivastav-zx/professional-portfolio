"use client";

import { useState, type MouseEvent } from "react";
import "./brands.css";

const HEADLINE_CHARS = Array.from("loved by none.");

export function BrandsSection() {
  const [hovered, setHovered] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0, nx: 0, ny: 0 });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    const nx = relX / (rect.width / 2 || 1);
    const ny = relY / (rect.height / 2 || 1);
    setPointer({ x: relX, y: relY, nx, ny });
  };

  const handleMouseLeave = () => {
    setHovered(false);
    setPointer({ x: 0, y: 0, nx: 0, ny: 0 });
  };

  const totalChars = HEADLINE_CHARS.length;

  return (
    <section className="poet-section" aria-label="loved by none.">
      <div className="container tw-container-1800-px">
        <div
          className={`poet-artwork${hovered ? " is-hovered" : ""}`}
          tabIndex={0}
          onMouseEnter={() => setHovered(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Subtle cursor-reactive monochrome depth element */}
          <div
            className="poet-halo"
            aria-hidden="true"
            style={{
              transform: `translate(calc(-50% + ${(pointer.nx * 26).toFixed(1)}px), calc(-50% + ${(pointer.ny * 18).toFixed(1)}px))`,
            }}
          >
            <span className="poet-orbit-dot" />
          </div>

          {/* Delicate hairline heart that splits apart & fades on hover */}
          <div className="poet-heart-wrap" aria-hidden="true">
            <svg
              className="poet-heart-svg"
              viewBox="0 0 24 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                className="poet-heart-half poet-heart-left"
                d="M12 20.5C12 20.5 2.5 14.3 2.5 7.4C2.5 4.2 4.9 1.8 7.9 1.8C9.8 1.8 11.4 2.8 12 4.4L10.9 8.2L12.6 11.6L11.2 15.1L12 20.5Z"
              />
              <path
                className="poet-heart-half poet-heart-right"
                d="M12 20.5C12 20.5 21.5 14.3 21.5 7.4C21.5 4.2 19.1 1.8 16.1 1.8C14.2 1.8 12.6 2.8 12 4.4"
              />
            </svg>
          </div>

          {/* Pointer-reactive letter-by-letter headline */}
          <h2 className="poet-headline" aria-label="loved by none.">
            {HEADLINE_CHARS.map((char, idx) => {
              const centerDist = Math.abs(idx / (totalChars - 1) - (pointer.nx + 1) / 2);
              const lift = hovered ? Math.max(0, 1 - centerDist * 2.4) * -6 : 0;
              const drift = hovered ? pointer.nx * ((idx - totalChars / 2) * 0.25) : 0;

              return (
                <span
                  key={`${char}-${idx}`}
                  aria-hidden="true"
                  className={`poet-char${char === " " ? " is-space" : ""}${
                    char === "." ? " is-period" : ""
                  }`}
                  style={{
                    transform: `translate3d(${drift.toFixed(1)}px, ${lift.toFixed(1)}px, 0)`,
                  }}
                >
                  {char === " " ? "\u00A0" : char}
                </span>
              );
            })}
          </h2>

          {/* Asymmetric poetic secondary lines */}
          <div className="poet-lines">
            <p className="poet-line poet-line-first">remembered by few,</p>
            <p className="poet-line poet-line-second">
              understood by almost nobody.
            </p>
          </div>

          {/* Quiet closing promise */}
          <p className="poet-closing">
            <span className="poet-closing-rule" aria-hidden="true" />
            still creating something meaningful.
            <span className="poet-closing-rule" aria-hidden="true" />
          </p>
        </div>
      </div>
    </section>
  );
}
