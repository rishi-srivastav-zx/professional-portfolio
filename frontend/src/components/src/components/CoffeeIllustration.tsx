import {useEffect, useRef, useState} from 'react';

/**
 * Signature minimal monochrome coffee cup illustration with personality:
 * expressive face, gentle floating/micro-rotation, curling steam, decorative stars,
 * and a playful bounce + happy squint reaction on click/tap.
 */
export function CoffeeIllustration() {
  const [isTapped, setIsTapped] = useState(false);
  const [isHappy, setIsHappy] = useState(false);
  const [tapCount, setTapCount] = useState(0);
  const tapTimerRef = useRef<number | null>(null);
  const moodTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
      if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);
    };
  }, []);

  const handleInteract = () => {
    setIsTapped(false);
    setIsHappy(true);
    setTapCount((prev) => prev + 1);

    window.requestAnimationFrame(() => setIsTapped(true));

    if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    if (moodTimerRef.current !== null) window.clearTimeout(moodTimerRef.current);

    tapTimerRef.current = window.setTimeout(() => setIsTapped(false), 480);
    moodTimerRef.current = window.setTimeout(() => setIsHappy(false), 1200);
  };

  return (
    <div className="flex h-full flex-col items-center justify-center">
      <button
        type="button"
        onClick={handleInteract}
        aria-label="Tap the coffee cup illustration for a playful reaction"
        className="group relative flex w-full max-w-[440px] flex-col items-center justify-center rounded-2xl border border-[rgba(15,15,14,0.1)] bg-[#FFFFFF] px-8 py-12 text-center transition-all duration-200 hover:border-[rgba(15,15,14,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F6F6F4] sm:px-10 sm:py-14"
      >
        <div
          className={`relative w-full max-w-[270px] ${
            isTapped ? 'animate-cup-tap' : 'animate-cup-float'
          }`}
        >
          <svg
            viewBox="0 0 260 220"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            {/* Subtle decorative stars & dots around cup */}
            <path
              d="M44 68L46.4 76.6L55 79L46.4 81.4L44 90L41.6 81.4L33 79L41.6 76.6L44 68Z"
              fill="#0F0F0E"
              className="animate-star-1"
            />
            <path
              d="M214 54L215.8 60.2L222 62L215.8 63.8L214 70L212.2 63.8L206 62L212.2 60.2L214 54Z"
              fill="#5F5F5B"
              className="animate-star-2"
            />
            <path
              d="M226 118L227.3 122.7L232 124L227.3 125.3L226 130L224.7 125.3L220 124L224.7 122.7L226 118Z"
              fill="#0F0F0E"
              fillOpacity="0.65"
              className="animate-star-3"
            />
            <circle cx="56" cy="138" r="2.2" fill="#0F0F0E" fillOpacity="0.3" />
            <circle cx="30" cy="112" r="1.6" fill="#0F0F0E" fillOpacity="0.2" />
            <circle cx="198" cy="40" r="1.6" fill="#0F0F0E" fillOpacity="0.28" />

            {/* Delicate curling monochrome steam wisps */}
            <path
              d="M104 68C96 54 112 42 103 26"
              stroke="#5F5F5B"
              strokeWidth="2"
              strokeLinecap="round"
              className="animate-sig-steam-1"
            />
            <path
              d="M128 64C119 46 137 32 127 14"
              stroke="#0F0F0E"
              strokeWidth="2.15"
              strokeLinecap="round"
              className="animate-sig-steam-2"
            />
            <path
              d="M152 69C144 55 159 44 151 29"
              stroke="#5F5F5B"
              strokeWidth="1.9"
              strokeLinecap="round"
              className="animate-sig-steam-3"
            />

            {/* Soft ground shadow ellipse on smokey-white surface */}
            <ellipse cx="128" cy="196" rx="74" ry="8.5" fill="#ECECE9" />

            {/* Saucer */}
            <path
              d="M52 178C52 174 86 172 128 172C170 172 204 174 204 178C204 186.5 170 193 128 193C86 193 52 186.5 52 178Z"
              fill="#F6F6F4"
              stroke="#0F0F0E"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <ellipse
              cx="128"
              cy="177.5"
              rx="50"
              ry="5.5"
              fill="none"
              stroke="#0F0F0E"
              strokeOpacity="0.16"
              strokeWidth="1.4"
            />

            {/* Cup handle */}
            <path
              d="M180 104H194C207.255 104 218 114.745 218 128C218 141.255 207.255 152 194 152H174"
              fill="none"
              stroke="#0F0F0E"
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M180 104H194C207.255 104 218 114.745 218 128C218 141.255 207.255 152 194 152H174"
              fill="none"
              stroke="#F6F6F4"
              strokeWidth="7.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Main ceramic mug body */}
            <path
              d="M72 88H184V133C184 162.823 159.823 185 130 185H126C96.1766 185 72 162.823 72 133V88Z"
              fill="#FFFFFF"
              stroke="#0F0F0E"
              strokeWidth="2.6"
              strokeLinejoin="round"
            />

            {/* Subtle smokey-white shading strip on right curve */}
            <path
              d="M162 98C168 118 166 154 148 176C166 171 180 155 180 133V94L162 98Z"
              fill="#ECECE9"
              fillOpacity="0.9"
            />

            {/* Rim opening */}
            <ellipse
              cx="128"
              cy="88"
              rx="56"
              ry="13"
              fill="#ECECE9"
              stroke="#0F0F0E"
              strokeWidth="2.6"
            />
            {/* Espresso liquid inside */}
            <ellipse cx="128" cy="89.5" rx="46.5" ry="8.5" fill="#0F0F0E" />
            {/* Minimal white latte crema crescent */}
            <path
              d="M95 88.5C105 84.5 123 83.2 140 85.2C125 87.6 108 89.2 95 88.5Z"
              fill="#F6F6F4"
              fillOpacity="0.72"
            />

            {/* Subtle highlight line on left side */}
            <path
              d="M84 109V136"
              stroke="#0F0F0E"
              strokeOpacity="0.14"
              strokeWidth="2.2"
              strokeLinecap="round"
            />

            {/* Tiny expressive face */}
            {isHappy ? (
              <g>
                {/* Happy curved squinting eyes */}
                <path
                  d="M104 134C106.5 129.5 112.5 129.5 115 134"
                  stroke="#0F0F0E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M141 134C143.5 129.5 149.5 129.5 152 134"
                  stroke="#0F0F0E"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                {/* Soft cheeks */}
                <ellipse cx="98" cy="141" rx="5.5" ry="2.6" fill="#ECECE9" />
                <ellipse cx="158" cy="141" rx="5.5" ry="2.6" fill="#ECECE9" />
                {/* Cheerful smile */}
                <path
                  d="M119 141C122.5 146.5 133.5 146.5 137 141"
                  stroke="#0F0F0E"
                  strokeWidth="2.3"
                  strokeLinecap="round"
                />
              </g>
            ) : (
              <g>
                {/* Calm expressive dot eyes with soft blink gleam */}
                <circle cx="109.5" cy="133" r="3.2" fill="#0F0F0E" />
                <circle cx="108.5" cy="131.8" r="1" fill="#FFFFFF" />
                <circle cx="146.5" cy="133" r="3.2" fill="#0F0F0E" />
                <circle cx="145.5" cy="131.8" r="1" fill="#FFFFFF" />
                {/* Subtle neutral cheek dots */}
                <ellipse cx="98" cy="140.5" rx="4.5" ry="2.1" fill="#ECECE9" />
                <ellipse cx="158" cy="140.5" rx="4.5" ry="2.1" fill="#ECECE9" />
                {/* Sweet minimal smile */}
                <path
                  d="M121 141.5C124.2 145.2 131.8 145.2 135 141.5"
                  stroke="#0F0F0E"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </g>
            )}
          </svg>
        </div>

        <div className="mt-4 flex items-center gap-2 text-xs text-[#5F5F5B] tabular-nums">
          <span>{tapCount === 0 ? 'Click the cup to say hello' : 'Cheers from Shan ☕'}</span>
          {tapCount > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {tapCount} {tapCount === 1 ? 'clink' : 'clinks'}
              </span>
            </>
          )}
        </div>
      </button>
    </div>
  );
}
