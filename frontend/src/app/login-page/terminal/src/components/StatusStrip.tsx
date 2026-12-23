import type { AuthStage } from '../types/terminal';

interface StatusStripProps {
  stage: AuthStage;
}

export function StatusStrip({ stage }: StatusStripProps) {
  const accessText = stage === 'granted' ? 'GRANTED' : 'RESTRICTED';
  const accessColor = stage === 'granted' ? 'text-[#259B69]' : 'text-[#252936]';

  return (
    <div className="w-full mt-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-[11px] sm:text-[12px] text-[#777E8C] px-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            SYSTEM: <span className="text-[#259B69] font-medium">ONLINE</span>
          </span>
          <span className="hidden sm:inline text-[#D5D8DF]" aria-hidden="true">
            ·
          </span>
          <span>
            AUTH: <span className="text-[#252936] font-medium">JWT / HTTP-ONLY</span>
          </span>
          <span className="hidden sm:inline text-[#D5D8DF]" aria-hidden="true">
            ·
          </span>
          <span>
            ACCESS: <span className={`font-medium ${accessColor}`}>{accessText}</span>
          </span>
        </div>

        <span className="text-[11px] sm:text-[12px] font-mono text-[#777E8C]">
          Protected by rate limiting &amp; CSRF
        </span>
      </div>
    </div>
  );
}
