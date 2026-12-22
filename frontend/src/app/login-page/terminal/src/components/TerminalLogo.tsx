interface TerminalLogoProps {
  className?: string;
}

export function TerminalLogo({ className = 'w-5 h-5' }: TerminalLogoProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="2.25"
        y="3.25"
        width="19.5"
        height="17.5"
        rx="4"
        stroke="#252936"
        strokeWidth="1.6"
      />
      <path
        d="M7.5 9.25L10.75 12L7.5 14.75"
        stroke="#477BFF"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.75 14.75H16.5"
        stroke="#252936"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}
