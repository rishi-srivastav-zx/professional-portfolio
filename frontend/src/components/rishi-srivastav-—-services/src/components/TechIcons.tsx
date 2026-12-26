import type { TechId } from '../data/services';

interface TechIconProps {
  id: TechId;
  className?: string;
}

export function TechIcon({ id, className = 'h-5 w-5' }: TechIconProps) {
  switch (id) {
    case 'react':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.4" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(60 12 12)"
            stroke="currentColor"
            strokeWidth="1.4"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            transform="rotate(120 12 12)"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
      );

    case 'nextjs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M8.5 16V8l9.2 11.4"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M15.5 8v5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );

    case 'javascript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M11 10.5v5c0 1.2-.7 1.8-1.7 1.8-.6 0-1.1-.2-1.4-.6"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M17.2 11.4c-.3-.6-.9-.9-1.6-.9-.9 0-1.6.5-1.6 1.3 0 .8.6 1.1 1.6 1.4 1.1.3 1.8.8 1.8 1.8 0 1-.8 1.7-2 1.7-.9 0-1.7-.4-2-1.1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'typescript':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="M6.8 10.5h4.8M9.2 10.5v6.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M17.2 11.5c-.3-.6-.9-.9-1.6-.9-.9 0-1.5.5-1.5 1.2 0 .8.6 1.1 1.6 1.4 1 .3 1.7.7 1.7 1.7s-.8 1.7-1.9 1.7c-.9 0-1.6-.4-2-1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'tailwind':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path
            d="M7 12c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'nodejs':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8 20 7.4v9.2L12 21.2 4 16.6V7.4L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M9.2 14.5v-5l5.6 5v-5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'express':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4.5 15.5V8.5h5M4.5 12h4.2"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="m13 8.5 6.5 7M19.5 8.5l-6.5 7"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'rest':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M7 7 3.5 12 7 17M17 7l3.5 5L17 17"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.8 6.5 10.2 17.5"
            stroke="currentColor"
            strokeWidth="1.55"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'jwt':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 3.5v5.8M12 14.7v5.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="m4.6 7.8 5 2.9M14.4 13.3l5 2.9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
          <path d="m19.4 7.8-5 2.9M9.6 13.3l-5 2.9" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );

    case 'mongodb':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 2.8s5.6 4.7 5.6 10.6c0 3.7-2.2 6.3-4.6 7.6v1.2h-2V21c-2.4-1.3-4.6-3.9-4.6-7.6C6.4 7.5 12 2.8 12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M12 8.2v12.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'postgresql':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6.5" rx="7.5" ry="3.2" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M4.5 6.5V12c0 1.8 3.4 3.2 7.5 3.2s7.5-1.4 7.5-3.2V6.5"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M4.5 12v5.5c0 1.8 3.4 3.2 7.5 3.2s7.5-1.4 7.5-3.2V12"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>
      );

    case 'mysql':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <ellipse cx="12" cy="6" rx="7" ry="2.8" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path d="M5 10.2c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" stroke="currentColor" strokeWidth="1.4" />
          <path d="M5 14.3c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" stroke="currentColor" strokeWidth="1.4" />
        </svg>
      );

    case 'git':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect
            x="5.4"
            y="5.4"
            width="13.2"
            height="13.2"
            rx="1.8"
            transform="rotate(45 12 12)"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <circle cx="12" cy="8.5" r="1.4" fill="currentColor" />
          <circle cx="12" cy="15.5" r="1.4" fill="currentColor" />
          <circle cx="15.2" cy="12" r="1.4" fill="currentColor" />
          <path d="M12 9.9v4.2M13 9.5l1.4 1.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );

    case 'github':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M9.5 18.8c-4 1.2-4-2-5.6-2.4m11.2 4.8v-3c0-1 .1-1.4-.5-2 2.4-.3 4.9-1.2 4.9-5.3 0-1.2-.4-2.1-1.1-2.9.1-.3.5-1.4-.1-2.9 0 0-.9-.3-3 1.1a10.4 10.4 0 0 0-5.6 0c-2.1-1.4-3-1.1-3-1.1-.6 1.5-.2 2.6-.1 2.9-.7.8-1.1 1.7-1.1 2.9 0 4.1 2.5 5 4.9 5.3-.5.4-.6 1.1-.5 2v3"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'postman':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M7.5 14.8 16.5 7.5l-3.3 9.3-2-3.1-3.7 1.1Z"
            stroke="currentColor"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'vercel':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path d="M12 4.2 21 19.8H3L12 4.2Z" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round" />
        </svg>
      );

    case 'netlify':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3 21 12l-9 9-9-9 9-9Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M7.5 7.5 16.5 16.5M16.5 7.5 7.5 16.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
  }
}
