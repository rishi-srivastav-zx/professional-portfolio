"use client";

import { useEffect, useState } from "react";

interface BlogHeroProps {
  totalArticles: number;
  totalCategories: number;
}

export function BlogHero({ totalArticles, totalCategories }: BlogHeroProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <section className="blg-hero" aria-label="Blog introduction">
      <div className="blg-container">
        <div
          className={`blg-hero-meta blg-reveal${visible ? " is-visible" : ""}`}
        >
          <span className="blg-eyebrow">
            <span className="blg-eyebrow-dot" aria-hidden="true" />
            Personal Journal / Development Notes
          </span>
          <span className="blg-issue-stamp">
            <span>Issue 01</span>
            <span>—</span>
            <span>Dehradun, IN</span>
          </span>
        </div>

        <div className="blg-hero-grid">
          <h1
            className={`blg-hero-title blg-reveal${visible ? " is-visible" : ""}`}
            style={{ transitionDelay: "70ms" }}
          >
            Thoughts, Ideas <span className="blg-hero-accent">&amp;</span>{" "}
            Things I&apos;m Building.
          </h1>

          <div
            className={`blg-hero-aside blg-reveal${visible ? " is-visible" : ""}`}
            style={{ transitionDelay: "140ms" }}
          >
            <p className="blg-hero-lead">
              Exploring development, creative technology, engineering decisions,
              and lessons learned along the way.
            </p>

            <div className="blg-hero-stats" aria-label="Journal summary">
              <div className="blg-hero-stat">
                <span className="blg-hero-stat-num">
                  {String(totalArticles).padStart(2, "0")}
                </span>
                <span className="blg-hero-stat-label">Articles</span>
              </div>
              <div className="blg-hero-stat">
                <span className="blg-hero-stat-num">
                  {String(totalCategories).padStart(2, "0")}
                </span>
                <span className="blg-hero-stat-label">Topics</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
