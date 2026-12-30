"use client";

import Link from "next/link";
import "./hanging-coffee-mug.css";

/**
 * Monochrome editorial coffee mug character hanging physically from the
 * bottom edge of the portfolio header.
 */
export function HangingCoffeeMug() {
  return (
    <div className="hmug-anchor" data-testid="hanging-coffee-mug-anchor">
      <Link
        href="/buy-me-a-coffee"
        className="hmug-link"
        aria-label="Buy me a coffee"
      >
        <svg
          className="hmug-svg"
          viewBox="0 0 82 112"
          width="68"
          height="93"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <defs>
            <linearGradient
              id="hmug-mono-body"
              x1="12"
              y1="56"
              x2="58"
              y2="98"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#f5f5f5" />
              <stop offset="100%" stopColor="#e4e4e7" />
            </linearGradient>
            <linearGradient
              id="hmug-mono-handle"
              x1="54"
              y1="66"
              x2="72"
              y2="90"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#f5f5f5" />
              <stop offset="100%" stopColor="#d4d4d8" />
            </linearGradient>
          </defs>

          {/* Header anchor pin */}
          <circle cx="35" cy="2.4" r="2.3" fill="#02080d" />

          {/* Thin taut hanging string */}
          <line
            x1="35"
            y1="2.4"
            x2="35"
            y2="47"
            stroke="#02080d"
            strokeWidth="1.2"
            strokeLinecap="round"
          />

          {/* Tiny tie loop above mug */}
          <circle
            cx="35"
            cy="47.4"
            r="2.1"
            fill="#f5f5f5"
            stroke="#02080d"
            strokeWidth="1.2"
          />
          <path
            d="M31.4 51.8 Q35 45.6 38.6 51.8"
            stroke="#02080d"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Tiny animated monochrome steam */}
          <path
            className="hmug-steam"
            d="M28.5 46 C27.2 42.5, 30.2 40.5, 29 37"
            stroke="#52525b"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            className="hmug-steam hmug-steam-2"
            d="M41.5 46 C40.2 42.5, 43.2 40.5, 42 37"
            stroke="#71717a"
            strokeWidth="1.15"
            strokeLinecap="round"
          />

          {/* Tiny sparkle revealed on hover */}
          <path
            className="hmug-sparkle"
            d="M66 53 L67.2 56.2 L70.4 57.4 L67.2 58.6 L66 61.8 L64.8 58.6 L61.6 57.4 L64.8 56.2 Z"
            fill="#02080d"
            style={{ transformOrigin: "66px 57.4px" }}
          />

          <g className="hmug-body-group">
            {/* Curved monochrome handle */}
            <path
              d="M55 67.5 C70 65.5, 71 89, 53.5 89"
              stroke="#02080d"
              strokeWidth="7.2"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M55 67.5 C70 65.5, 71 89, 53.5 89"
              stroke="url(#hmug-mono-handle)"
              strokeWidth="4.6"
              strokeLinecap="round"
              fill="none"
            />

            {/* Plump rounded smokey-white cup body */}
            <path
              d="M12.5 57.5
                 C12.5 57.5, 11.4 76, 14.3 87.2
                 C17 97.6, 24.8 103, 35 103
                 C45.2 103, 53 97.6, 55.7 87.2
                 C58.6 76, 57.5 57.5, 57.5 57.5 Z"
              fill="url(#hmug-mono-body)"
              stroke="#02080d"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />

            {/* Subtle hand-drawn vertical highlight */}
            <path
              d="M19 66.5 C18.4 74.5, 19.1 81, 20.6 86.8"
              stroke="#ffffff"
              strokeWidth="2.8"
              strokeLinecap="round"
              opacity="0.8"
            />

            {/* Soft rounded top rim */}
            <ellipse
              cx="35"
              cy="57"
              rx="22.5"
              ry="7.6"
              fill="#fafafa"
              stroke="#02080d"
              strokeWidth="1.45"
            />

            {/* Deep-black coffee interior */}
            <ellipse cx="35" cy="57" rx="18" ry="5.8" fill="#18181b" />
            <path
              d="M22.5 57.2 Q29.5 54.4 36 56.8 Q41.5 58.6 47 56.4"
              stroke="#52525b"
              strokeWidth="1.1"
              strokeLinecap="round"
              fill="none"
              opacity="0.7"
            />

            {/* Subtle neutral cheeks */}
            <ellipse cx="22.5" cy="82.2" rx="3.4" ry="1.8" fill="#d4d4d8" opacity="0.85" />
            <ellipse cx="47.5" cy="82.2" rx="3.4" ry="1.8" fill="#d4d4d8" opacity="0.85" />

            {/* Idle blinking eyes */}
            <g className="hmug-eyes-idle">
              <circle cx="27.5" cy="77" r="2.6" fill="#02080d" />
              <circle cx="26.6" cy="76.05" r="0.9" fill="#ffffff" />
              <circle cx="42.5" cy="77" r="2.6" fill="#02080d" />
              <circle cx="41.6" cy="76.05" r="0.9" fill="#ffffff" />
            </g>

            {/* Happy hover ^ ^ eyes */}
            <g className="hmug-eyes-happy">
              <path
                d="M24.2 78 Q27.5 73.5 30.8 78"
                stroke="#02080d"
                strokeWidth="2.05"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M39.2 78 Q42.5 73.5 45.8 78"
                stroke="#02080d"
                strokeWidth="2.05"
                strokeLinecap="round"
                fill="none"
              />
            </g>

            {/* Subtle sweet smile */}
            <path
              className="hmug-smile-idle"
              d="M31.8 83 Q35 85.8 38.2 83"
              stroke="#02080d"
              strokeWidth="1.6"
              strokeLinecap="round"
              fill="none"
            />
            <path
              className="hmug-smile-happy"
              d="M30.6 82.4 Q35 87.4 39.4 82.4"
              stroke="#02080d"
              strokeWidth="1.85"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
      </Link>

      <span className="hmug-tooltip" role="tooltip">
        Buy me a coffee
      </span>
    </div>
  );
}
