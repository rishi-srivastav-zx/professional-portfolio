import { ArrowRight, RotateCcw, Terminal } from '../icons';

interface AccessGrantedProps {
  verifiedEmail: string | null;
  sessionTime: string;
  onOpenDashboard: () => void;
  onRestart: () => void;
  onReturnToShell: () => void;
}

export function AccessGranted({
  verifiedEmail,
  sessionTime,
  onOpenDashboard,
  onRestart,
  onReturnToShell,
}: AccessGrantedProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-12 sm:py-16 min-h-[380px] sm:min-h-[420px] animate-granted-rise">
      {/* Animated minimal seal */}
      <div className="mb-7">
        <svg
          viewBox="0 0 60 60"
          className="w-16 h-16"
          fill="none"
          aria-hidden="true"
        >
          <circle
            cx="30"
            cy="30"
            r="26"
            stroke="#E8E9EC"
            strokeWidth="2"
          />
          <circle
            cx="30"
            cy="30"
            r="26"
            stroke="#259B69"
            strokeWidth="2"
            strokeLinecap="round"
            transform="rotate(-90 30 30)"
            className="animate-ring-draw"
          />
          <path
            d="M20 30.5L26.8 37.2L40.5 23.5"
            stroke="#259B69"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-check-draw"
          />
        </svg>
      </div>

      <p className="font-mono text-[12px] font-semibold tracking-[0.14em] text-[#259B69] mb-2">
        ACCESS GRANTED
      </p>

      <h2 className="font-sans text-[28px] sm:text-[34px] font-semibold tracking-[-0.02em] text-[#252936] text-balance">
        Welcome back, admin.
      </h2>

      <p className="font-sans text-[15px] text-[#777E8C] mt-2 max-w-md">
        Authenticated via secure HttpOnly cookie. Redirecting to your CMS dashboard…
      </p>

      {/* Clean unboxed session metadata */}
      <div className="mt-7 pt-6 border-t border-[#E8E9EC] w-full max-w-sm font-mono text-[12px] space-y-2 text-left">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#777E8C]">Verified identity</span>
          <span className="text-[#252936] font-medium truncate">
            {verifiedEmail ?? 'admin'}
          </span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#777E8C]">Sequence time</span>
          <span className="text-[#252936] tabular-nums">{sessionTime}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="text-[#777E8C]">Authentication</span>
          <span className="text-[#259B69] font-medium">JWT · HttpOnly cookie</span>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
        <button
          type="button"
          onClick={onOpenDashboard}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#252936] text-[#FFFFFF] text-[13px] font-medium hover:bg-[#343949] transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40"
        >
          <span>Open Admin Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.75} />
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E8E9EC] bg-[#FFFFFF] text-[#252936] text-[13px] font-medium hover:bg-[#FBFBFA] hover:border-[#D5D8DF] transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40"
        >
          <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
          New login
        </button>
        <button
          type="button"
          onClick={onReturnToShell}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E8E9EC] bg-[#FFFFFF] text-[#252936] text-[13px] font-medium hover:bg-[#FBFBFA] hover:border-[#D5D8DF] transition-colors cursor-pointer whitespace-nowrap w-full sm:w-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40"
        >
          <Terminal className="w-3.5 h-3.5 text-[#777E8C]" strokeWidth={1.75} />
          Log
        </button>
      </div>
    </div>
  );
}
