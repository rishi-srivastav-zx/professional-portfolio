import { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Copy } from '../icons';
import { DEMO_ALLOWED_EMAILS, DEMO_PASSWORD } from '../config/demoCredentials';
import type { AuthStage } from '../types/terminal';

interface StatusStripProps {
  stage: AuthStage;
}

export function StatusStrip({ stage }: StatusStripProps) {
  const [showDemoInfo, setShowDemoInfo] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'email' | 'password' | null>(null);

  const accessText = stage === 'granted' ? 'GRANTED' : 'RESTRICTED';
  const accessColor = stage === 'granted' ? 'text-[#259B69]' : 'text-[#252936]';

  const handleCopy = (value: string, key: 'email' | 'password') => {
    navigator.clipboard?.writeText(value).catch(() => undefined);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1500);
  };

  return (
    <div className="w-full mt-5 space-y-3">
      {/* Requested understated developer status area outside the terminal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-[11px] sm:text-[12px] text-[#777E8C] px-1">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            SYSTEM: <span className="text-[#259B69] font-medium">ONLINE</span>
          </span>
          <span className="hidden sm:inline text-[#D5D8DF]" aria-hidden="true">
            ·
          </span>
          <span>
            ENVIRONMENT: <span className="text-[#252936] font-medium">DEVELOPMENT</span>
          </span>
          <span className="hidden sm:inline text-[#D5D8DF]" aria-hidden="true">
            ·
          </span>
          <span>
            ACCESS: <span className={`font-medium ${accessColor}`}>{accessText}</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setShowDemoInfo((prev) => !prev)}
          aria-expanded={showDemoInfo}
          className="inline-flex items-center gap-1.5 text-[11px] sm:text-[12px] font-mono text-[#777E8C] hover:text-[#477BFF] transition-colors cursor-pointer self-start sm:self-auto whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40 rounded"
        >
          <span>Demo credentials</span>
          {showDemoInfo ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Collapsible reference so visitors can test the frontend-only flow easily */}
      {showDemoInfo && (
        <div className="border border-[#E8E9EC] rounded-lg bg-[#FFFFFF] px-4 py-3.5 text-[12px] font-mono animate-entry-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[#777E8C]">Allowlisted email:</span>
                <span className="text-[#252936] font-medium">
                  {DEMO_ALLOWED_EMAILS[0]}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(DEMO_ALLOWED_EMAILS[0], 'email')}
                  className="inline-flex items-center gap-1 text-[11px] text-[#477BFF] hover:underline cursor-pointer"
                  aria-label="Copy demo email"
                >
                  {copiedKey === 'email' ? (
                    <>
                      <Check className="w-3 h-3 text-[#259B69]" />
                      <span className="text-[#259B69]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[#777E8C]">Demo password:</span>
                <span className="text-[#252936] font-medium">{DEMO_PASSWORD}</span>
                <button
                  type="button"
                  onClick={() => handleCopy(DEMO_PASSWORD, 'password')}
                  className="inline-flex items-center gap-1 text-[11px] text-[#477BFF] hover:underline cursor-pointer"
                  aria-label="Copy demo password"
                >
                  {copiedKey === 'password' ? (
                    <>
                      <Check className="w-3 h-3 text-[#259B69]" />
                      <span className="text-[#259B69]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <p className="text-[11px] text-[#777E8C] pt-1">
                Also accepted: {DEMO_ALLOWED_EMAILS.slice(1).join(' · ')} — hidden commands exist too.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
