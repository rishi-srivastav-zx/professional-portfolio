import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {useRouter} from '../lib/router';

interface HangingCoffeeMugProps {
  isActive?: boolean;
}

/**
 * Monochrome decorative coffee mug hanging from a thin black string beneath the header.
 * Swings gently at rest, swings more playfully on hover/focus, and bounces on click
 * before navigating to /buy-me-a-coffee.
 */
export function HangingCoffeeMug({isActive = false}: HangingCoffeeMugProps) {
  const {navigate} = useRouter();
  const [isBouncing, setIsBouncing] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }

    event.preventDefault();

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      navigate('/buy-me-a-coffee');
      return;
    }

    setIsBouncing(true);
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setIsBouncing(false);
      navigate('/buy-me-a-coffee');
    }, 200);
  };

  return (
    <div className="relative flex items-start justify-center self-start -mt-px">
      <a
        href="/buy-me-a-coffee"
        onClick={handleClick}
        aria-label="Fuel my next idea — Buy me a coffee"
        aria-current={isActive ? 'page' : undefined}
        className="group relative flex flex-col items-center rounded-b-lg px-2 pt-0 pb-1.5 outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0E] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F6F4]"
      >
        <span
          className={`animate-mug-pendulum inline-flex flex-col items-center ${
            isBouncing ? 'animate-mug-bounce' : ''
          }`}
        >
          <svg
            width="40"
            height="56"
            viewBox="0 0 40 56"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="overflow-visible drop-shadow-[0_4px_8px_rgba(15,15,14,0.08)]"
            aria-hidden="true"
          >
            {/* Anchor pin & thin black hanging string */}
            <circle cx="20" cy="1.5" r="1.4" fill="#0F0F0E" />
            <line
              x1="20"
              y1="2"
              x2="20"
              y2="25.5"
              stroke="#0F0F0E"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
            {/* Tiny hanging ring */}
            <circle cx="20" cy="26.2" r="2" fill="#F6F6F4" stroke="#0F0F0E" strokeWidth="1.15" />

            {/* Subtle rising monochrome steam */}
            <path
              d="M15.8 21.5C15 19.7 16.6 18.6 15.8 16.8"
              stroke="#5F5F5B"
              strokeWidth="1.1"
              strokeLinecap="round"
              className="animate-steam-1 opacity-0"
            />
            <path
              d="M20.2 20.4C19.4 18.5 21 17.2 20.2 15.2"
              stroke="#0F0F0E"
              strokeOpacity="0.65"
              strokeWidth="1.1"
              strokeLinecap="round"
              className="animate-steam-2 opacity-0"
            />
            <path
              d="M24.2 21.8C23.5 20.1 24.9 19 24.2 17.4"
              stroke="#5F5F5B"
              strokeWidth="1"
              strokeLinecap="round"
              className="animate-steam-3 opacity-0"
            />

            {/* Tiny four-point sparkle on hover/focus or active page */}
            <path
              d="M6.5 27L7.1 28.9L9 29.5L7.1 30.1L6.5 32L5.9 30.1L4 29.5L5.9 28.9L6.5 27Z"
              fill="#0F0F0E"
              className={`transition-opacity duration-200 ${
                isActive
                  ? 'opacity-85'
                  : 'opacity-0 group-hover:opacity-90 group-focus-visible:opacity-90'
              }`}
            />
            <path
              d="M33.5 23L34 24.3L35.3 24.8L34 25.3L33.5 26.6L33 25.3L31.7 24.8L33 24.3L33.5 23Z"
              fill="#5F5F5B"
              className={`transition-opacity duration-200 ${
                isActive
                  ? 'opacity-75'
                  : 'opacity-0 group-hover:opacity-80 group-focus-visible:opacity-80'
              }`}
            />

            {/* Mug handle */}
            <path
              d="M29 32.5H31.5C33.433 32.5 35 34.067 35 36V36.8C35 38.733 33.433 40.3 31.5 40.3H28.7"
              stroke="#0F0F0E"
              strokeWidth="1.95"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Ceramic monochrome mug body */}
            <path
              d="M11 29.5H29V38.5C29 43.1944 25.1944 47 20.5 47H19.5C14.8056 47 11 43.1944 11 38.5V29.5Z"
              fill={isActive ? '#0F0F0E' : '#F6F6F4'}
              stroke="#0F0F0E"
              strokeWidth="1.75"
              strokeLinejoin="round"
              className="transition-colors duration-200 group-hover:fill-[#FFFFFF]"
            />

            {/* Coffee surface inside rim */}
            <ellipse
              cx="20"
              cy="29.5"
              rx="8.6"
              ry="2.2"
              fill={isActive ? '#ECECE9' : '#0F0F0E'}
              stroke="#0F0F0E"
              strokeWidth="0.9"
            />

            {/* Hand-drawn tiny happy face on the mug */}
            <circle cx="17.2" cy="36.8" r="0.85" fill={isActive ? '#F6F6F4' : '#0F0F0E'} />
            <circle cx="22.8" cy="36.8" r="0.85" fill={isActive ? '#F6F6F4' : '#0F0F0E'} />
            <path
              d="M18.4 39.2C19.3 40.1 20.7 40.1 21.6 39.2"
              stroke={isActive ? '#F6F6F4' : '#0F0F0E'}
              strokeWidth="1.15"
              strokeLinecap="round"
            />

            {/* Subtle ceramic contour line */}
            <path
              d="M13.8 33.4V37.6"
              stroke={isActive ? '#5F5F5B' : '#0F0F0E'}
              strokeOpacity={isActive ? '0.6' : '0.18'}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>
        </span>

        {/* Accessible hover & focus tooltip */}
        <span
          role="tooltip"
          className="pointer-events-none absolute top-full right-0 mt-1.5 whitespace-nowrap rounded-md bg-[#0F0F0E] px-2.5 py-1.5 text-[11px] font-medium tracking-wide text-[#F6F6F4] opacity-0 shadow-sm translate-y-1 transition-all duration-150 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0"
        >
          Fuel my next idea ☕
        </span>
      </a>
    </div>
  );
}
