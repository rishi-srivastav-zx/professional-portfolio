import type { ServiceVisualType } from '../data/services';

interface ServiceVisualProps {
  type: ServiceVisualType;
}

export function ServiceVisual({ type }: ServiceVisualProps) {
  return (
    <div
      aria-hidden="true"
      className="flex h-[156px] w-full items-center justify-center border border-[#E4E1DA] bg-[#FFFFFF] px-6 transition-colors duration-200 group-hover:border-[#CFCBC2]"
    >
      <svg
        viewBox="0 0 260 112"
        fill="none"
        className="h-auto w-full max-w-[240px] transition-transform duration-300 ease-out group-hover:translate-x-0.5"
      >
        {type === 'website' && (
          <>
            <rect x="20" y="14" width="220" height="84" rx="2" stroke="#18181B" strokeWidth="1.2" />
            <line x1="20" y1="30" x2="240" y2="30" stroke="#D6D3CB" strokeWidth="1" />
            <line x1="36" y1="22" x2="64" y2="22" stroke="#18181B" strokeWidth="1.4" />
            <line x1="176" y1="22" x2="224" y2="22" stroke="#D6D3CB" strokeWidth="1.2" />
            <rect x="36" y="44" width="84" height="40" fill="#F3F1EC" stroke="#D6D3CB" strokeWidth="1" />
            <line x1="136" y1="48" x2="218" y2="48" stroke="#18181B" strokeWidth="1.8" />
            <line x1="136" y1="60" x2="206" y2="60" stroke="#B5B0A6" strokeWidth="1.2" />
            <line x1="136" y1="68" x2="190" y2="68" stroke="#D6D3CB" strokeWidth="1.2" />
            <rect x="136" y="76" width="46" height="9" fill="#C2410C" />
          </>
        )}

        {type === 'fullstack' && (
          <>
            <rect x="20" y="18" width="60" height="76" rx="2" stroke="#18181B" strokeWidth="1.2" />
            <rect x="100" y="18" width="60" height="76" rx="2" fill="#F3F1EC" stroke="#18181B" strokeWidth="1.2" />
            <rect x="180" y="18" width="60" height="76" rx="2" stroke="#18181B" strokeWidth="1.2" />
            <line x1="80" y1="56" x2="100" y2="56" stroke="#C2410C" strokeWidth="1.5" />
            <line x1="160" y1="56" x2="180" y2="56" stroke="#C2410C" strokeWidth="1.5" />
            <line x1="32" y1="36" x2="68" y2="36" stroke="#18181B" strokeWidth="1.4" />
            <line x1="32" y1="48" x2="60" y2="48" stroke="#CFCBC2" strokeWidth="1.2" />
            <line x1="32" y1="60" x2="64" y2="60" stroke="#CFCBC2" strokeWidth="1.2" />
            <rect x="114" y="42" width="32" height="28" stroke="#C2410C" strokeWidth="1.2" />
            <ellipse cx="210" cy="40" rx="16" ry="5.5" stroke="#18181B" strokeWidth="1.1" />
            <path d="M194 40v18c0 3 7.2 5.5 16 5.5s16-2.5 16-5.5V40" stroke="#18181B" strokeWidth="1.1" />
            <path d="M194 58v16c0 3 7.2 5.5 16 5.5s16-2.5 16-5.5V58" stroke="#B5B0A6" strokeWidth="1.1" />
          </>
        )}

        {type === 'frontend' && (
          <>
            <rect x="26" y="18" width="96" height="54" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
            <rect x="46" y="34" width="110" height="54" fill="#F3F1EC" stroke="#D6D3CB" strokeWidth="1.1" />
            <rect x="118" y="24" width="114" height="68" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
            <line x1="134" y1="42" x2="210" y2="42" stroke="#18181B" strokeWidth="1.6" />
            <line x1="134" y1="54" x2="188" y2="54" stroke="#B5B0A6" strokeWidth="1.2" />
            <rect x="134" y="66" width="34" height="12" stroke="#C2410C" strokeWidth="1.3" />
            <rect x="176" y="66" width="38" height="12" fill="#F3F1EC" stroke="#D6D3CB" strokeWidth="1" />
          </>
        )}

        {type === 'backend' && (
          <>
            <circle cx="44" cy="56" r="14" stroke="#18181B" strokeWidth="1.2" />
            <line x1="58" y1="56" x2="108" y2="56" stroke="#C2410C" strokeWidth="1.5" />
            <rect x="108" y="24" width="52" height="64" rx="2" fill="#F3F1EC" stroke="#18181B" strokeWidth="1.2" />
            <line x1="120" y1="40" x2="148" y2="40" stroke="#18181B" strokeWidth="1.3" />
            <line x1="120" y1="52" x2="144" y2="52" stroke="#B5B0A6" strokeWidth="1.2" />
            <line x1="120" y1="64" x2="148" y2="64" stroke="#C2410C" strokeWidth="1.3" />
            <line x1="120" y1="76" x2="138" y2="76" stroke="#B5B0A6" strokeWidth="1.2" />
            <line x1="160" y1="38" x2="200" y2="38" stroke="#18181B" strokeWidth="1.1" />
            <line x1="160" y1="56" x2="200" y2="56" stroke="#18181B" strokeWidth="1.1" />
            <line x1="160" y1="74" x2="200" y2="74" stroke="#18181B" strokeWidth="1.1" />
            <rect x="200" y="30" width="38" height="16" stroke="#D6D3CB" strokeWidth="1.1" />
            <rect x="200" y="48" width="38" height="16" stroke="#18181B" strokeWidth="1.1" />
            <rect x="200" y="66" width="38" height="16" stroke="#D6D3CB" strokeWidth="1.1" />
          </>
        )}

        {type === 'dashboard' && (
          <>
            <rect x="22" y="14" width="216" height="84" rx="2" stroke="#18181B" strokeWidth="1.2" />
            <line x1="68" y1="14" x2="68" y2="98" stroke="#D6D3CB" strokeWidth="1" />
            <rect x="32" y="28" width="26" height="5" fill="#C2410C" />
            <line x1="32" y1="44" x2="54" y2="44" stroke="#B5B0A6" strokeWidth="1.4" />
            <line x1="32" y1="54" x2="52" y2="54" stroke="#D6D3CB" strokeWidth="1.4" />
            <line x1="32" y1="64" x2="56" y2="64" stroke="#D6D3CB" strokeWidth="1.4" />
            <line x1="84" y1="30" x2="220" y2="30" stroke="#18181B" strokeWidth="1.2" />
            <line x1="84" y1="44" x2="220" y2="44" stroke="#E4E1DA" strokeWidth="1" />
            <line x1="84" y1="56" x2="220" y2="56" stroke="#E4E1DA" strokeWidth="1" />
            <polyline
              points="86,86 112,78 138,82 166,68 192,72 220,58"
              stroke="#C2410C"
              strokeWidth="1.6"
              fill="none"
            />
          </>
        )}

        {type === 'redesign' && (
          <>
            <rect x="22" y="20" width="84" height="72" rx="1" stroke="#B5B0A6" strokeWidth="1.1" strokeDasharray="3 3" />
            <line x1="34" y1="36" x2="92" y2="36" stroke="#CFCBC2" strokeWidth="2" />
            <line x1="34" y1="48" x2="78" y2="48" stroke="#D6D3CB" strokeWidth="2" />
            <rect x="34" y="60" width="28" height="18" stroke="#CFCBC2" strokeWidth="1" />
            <rect x="68" y="60" width="26" height="18" stroke="#CFCBC2" strokeWidth="1" />
            <path d="M118 56h24m-6-5 6 5-6 5" stroke="#C2410C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="154" y="20" width="84" height="72" rx="1" fill="#F3F1EC" stroke="#18181B" strokeWidth="1.2" />
            <line x1="168" y1="36" x2="222" y2="36" stroke="#18181B" strokeWidth="2" />
            <line x1="168" y1="46" x2="206" y2="46" stroke="#66666E" strokeWidth="1.4" />
            <rect x="168" y="58" width="56" height="22" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.1" />
            <rect x="168" y="58" width="16" height="4" fill="#C2410C" />
          </>
        )}

        {type === 'performance' && (
          <>
            <line x1="28" y1="86" x2="232" y2="86" stroke="#18181B" strokeWidth="1.2" />
            <rect x="44" y="60" width="28" height="26" fill="#F3F1EC" stroke="#CFCBC2" strokeWidth="1" />
            <rect x="92" y="46" width="28" height="40" fill="#F3F1EC" stroke="#B5B0A6" strokeWidth="1" />
            <rect x="140" y="34" width="28" height="52" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
            <rect x="188" y="20" width="28" height="66" fill="#C2410C" />
            <line x1="28" y1="20" x2="178" y2="20" stroke="#E4E1DA" strokeWidth="1" strokeDasharray="3 3" />
          </>
        )}

        {type === 'maintenance' && (
          <>
            <rect x="26" y="26" width="208" height="60" rx="2" stroke="#18181B" strokeWidth="1.2" />
            <line x1="48" y1="56" x2="212" y2="56" stroke="#D6D3CB" strokeWidth="1.2" />
            <circle cx="62" cy="56" r="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.3" />
            <circle cx="110" cy="56" r="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.3" />
            <circle cx="158" cy="56" r="6" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.3" />
            <circle cx="206" cy="56" r="6" fill="#C2410C" />
            <path d="M96 42h28M144 70h28" stroke="#B5B0A6" strokeWidth="1.2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}
