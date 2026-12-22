import { PROFILE } from "@/lib";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <span
      className={className}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "12px",
        lineHeight: 1,
        userSelect: "none",
      }}
    >
      <svg
        width="38"
        height="38"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Top diamond (lime-yellow) */}
        <rect
          x="15"
          y="3"
          width="10"
          height="10"
          rx="2.5"
          transform="rotate(45 20 8)"
          stroke="#d9ff00"
          strokeWidth="2.8"
        />
        {/* Left diamond (orange) */}
        <rect
          x="6"
          y="12"
          width="10"
          height="10"
          rx="2.5"
          transform="rotate(45 11 17)"
          stroke="#ff7a00"
          strokeWidth="2.8"
        />
        {/* Right diamond (amber) */}
        <rect
          x="24"
          y="12"
          width="10"
          height="10"
          rx="2.5"
          transform="rotate(45 29 17)"
          stroke="#ffb800"
          strokeWidth="2.8"
        />
        {/* Bottom diamond (orange-red) */}
        <rect
          x="15"
          y="21"
          width="10"
          height="10"
          rx="2.5"
          transform="rotate(45 20 26)"
          stroke="#ff4500"
          strokeWidth="2.8"
        />
      </svg>
      <span
        style={{
          fontSize: "26px",
          fontWeight: 800,
          letterSpacing: "0.02em",
          color: "#0b0b0b",
          textTransform: "uppercase",
          fontFamily: "var(--body-font, sans-serif)",
        }}
      >
        {PROFILE.firstName}
      </span>
    </span>
  );
}
