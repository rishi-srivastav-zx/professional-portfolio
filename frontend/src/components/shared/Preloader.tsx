"use client";

import { useEffect, useState } from "react";

export function Preloader() {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    // Guaranteed failsafe: always dismiss preloader even if GSAP hasn't loaded
    // or executes out of order on slower mobile connections.
    const timer = window.setTimeout(() => {
      setHidden(true);
    }, 3200);

    return () => window.clearTimeout(timer);
  }, []);

  if (hidden) return null;

  return (
    <div className="preloader" aria-hidden="true">
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="none">
        <path
          id="preloaderSvg"
          d="M0,1005S175,995,500,995s500,5,500,5V0H0Z"
        ></path>
      </svg>
      <div className="preloader-heading">
        <div className="load-text">
          <span>L</span>
          <span>o</span>
          <span>a</span>
          <span>d</span>
          <span>i</span>
          <span>n</span>
          <span>g</span>
        </div>
      </div>
    </div>
  );
}
