import React, { useState } from 'react';
import { Maximize2, Minimize2, Minus, RotateCcw } from '../icons';
import { formatClock, formatUptime } from '../engine/commandParser';
import type { AuthStage } from '../types/terminal';
import { TerminalLogo } from './TerminalLogo';

interface MagneticButtonProps {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  variant?: 'default' | 'danger';
  ariaPressed?: boolean;
}

function MagneticControl({
  label,
  onClick,
  children,
  variant = 'default',
  ariaPressed,
}: MagneticButtonProps) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-2.5, Math.min(2.5, (e.clientX - cx) * 0.25));
    const dy = Math.max(-2.5, Math.min(2.5, (e.clientY - cy) * 0.25));
    setOffset({ x: dx, y: dy });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      aria-label={label}
      aria-pressed={ariaPressed}
      title={label}
      style={{
        transform: `translate3d(${offset.x}px, ${offset.y}px, 0)`,
      }}
      className={`inline-flex items-center justify-center w-7 h-7 rounded-md border border-[#E8E9EC] bg-[#FBFBFA] transition-[transform,background-color,border-color,color] duration-150 ease-out cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40 ${
        variant === 'danger'
          ? 'text-[#777E8C] hover:text-[#E45C61] hover:border-[#E45C61]/40 hover:bg-[#E45C61]/5'
          : 'text-[#777E8C] hover:text-[#252936] hover:border-[#D3D6DD] hover:bg-white'
      }`}
    >
      {children}
    </button>
  );
}

interface TerminalHeaderProps {
  stage: AuthStage;
  emailVerified: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  now: Date;
  sessionStartedAt: number;
  onToggleMinimize: () => void;
  onToggleMaximize: () => void;
  onResetSession: () => void;
  onTitleClick: () => void;
  onFocusPrompt: () => void;
  titleModeNote: string | null;
}

const SESSION_LABEL: Record<AuthStage, { text: string; color: string }> = {
  root: { text: 'Guest session', color: 'text-[#777E8C]' },
  admin: { text: 'Admin workspace', color: 'text-[#477BFF]' },
  email: { text: 'Email check', color: 'text-[#477BFF]' },
  password: { text: 'Password check', color: 'text-[#477BFF]' },
  granted: { text: 'Access granted', color: 'text-[#259B69]' },
};

const JOURNEY_STEPS: Array<{ id: AuthStage; label: string }> = [
  { id: 'root', label: '~' },
  { id: 'admin', label: 'admin' },
  { id: 'email', label: 'email' },
  { id: 'password', label: 'password' },
  { id: 'granted', label: 'ready' },
];

const STAGE_ORDER: Record<AuthStage, number> = {
  root: 0,
  admin: 1,
  email: 2,
  password: 3,
  granted: 4,
};

export function TerminalHeader({
  stage,
  emailVerified,
  isMinimized,
  isMaximized,
  now,
  sessionStartedAt,
  onToggleMinimize,
  onToggleMaximize,
  onResetSession,
  onTitleClick,
  onFocusPrompt,
  titleModeNote,
}: TerminalHeaderProps) {
  const session = SESSION_LABEL[stage];
  const currentIdx = STAGE_ORDER[stage];
  const uptime = formatUptime(now.getTime() - sessionStartedAt);

  return (
    <header className="select-none border-b border-[#E8E9EC] bg-[#FFFFFF]">
      <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3">
        {/* Left: three subtle magnetic controls + brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-1.5 shrink-0">
            <MagneticControl
              label="Restart session"
              onClick={onResetSession}
              variant="danger"
            >
              <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            </MagneticControl>
            <MagneticControl
              label={isMinimized ? 'Restore terminal' : 'Minimize terminal'}
              onClick={onToggleMinimize}
              ariaPressed={isMinimized}
            >
              <Minus className="w-3.5 h-3.5" strokeWidth={1.75} />
            </MagneticControl>
            <MagneticControl
              label={isMaximized ? 'Exit expanded view' : 'Expand terminal'}
              onClick={onToggleMaximize}
              ariaPressed={isMaximized}
            >
              {isMaximized ? (
                <Minimize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              ) : (
                <Maximize2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              )}
            </MagneticControl>
          </div>

          <span className="hidden sm:block h-4 w-px bg-[#E8E9EC] shrink-0" aria-hidden="true" />

          <button
            type="button"
            onClick={() => {
              onTitleClick();
              onFocusPrompt();
            }}
            className="flex items-center gap-2 min-w-0 rounded-md px-1.5 py-0.5 -mx-1.5 hover:bg-[#F7F7F4] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40"
            title="Click to inspect session details"
          >
            <TerminalLogo className="w-4 h-4 shrink-0" />
            <span className="font-mono text-[12px] sm:text-[13px] font-semibold tracking-[0.02em] text-[#252936] whitespace-nowrap truncate">
              ACCESS:// TERMINAL
            </span>
          </button>
        </div>

        {/* Right: unboxed session state, clock, uptime */}
        <div className="flex items-center gap-3 text-[11px] sm:text-[12px] font-mono tabular-nums shrink-0">
          <span className={`font-medium whitespace-nowrap ${session.color}`}>
            {session.text}
          </span>
          <span className="hidden md:inline text-[#D5D8DF]" aria-hidden="true">
            ·
          </span>
          <span className="hidden md:inline text-[#777E8C] whitespace-nowrap">
            {formatClock(now)}
          </span>
          <span className="hidden lg:inline text-[#D5D8DF]" aria-hidden="true">
            ·
          </span>
          <span className="hidden lg:inline text-[#777E8C] whitespace-nowrap">
            up {uptime}
          </span>
        </div>
      </div>

      {/* Subtle hairline directory progression rail */}
      {!isMinimized && (
        <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-2 border-t border-[#E8E9EC]/80 bg-[#FBFBFA] overflow-x-auto">
          <nav aria-label="Authentication directory path" className="flex items-center gap-1.5 font-mono text-[11px] sm:text-[12px] whitespace-nowrap shrink-0">
            {JOURNEY_STEPS.map((step, index) => {
              const isCurrent = step.id === stage;
              const isComplete =
                index < currentIdx ||
                (step.id === 'email' && emailVerified && stage !== 'email');
              return (
                <React.Fragment key={step.id}>
                  {index > 0 && (
                    <span className="text-[#C8CBD3] px-0.5" aria-hidden="true">
                      /
                    </span>
                  )}
                  <span
                    className={`transition-colors duration-200 ${
                      isCurrent
                        ? 'text-[#477BFF] font-medium'
                        : isComplete
                          ? 'text-[#259B69]'
                          : 'text-[#777E8C]/70'
                    }`}
                  >
                    {isComplete && !isCurrent ? `✓ ${step.label}` : step.label}
                  </span>
                </React.Fragment>
              );
            })}
          </nav>

          <span className="hidden sm:inline font-mono text-[11px] text-[#777E8C] whitespace-nowrap truncate max-w-[260px]">
            {titleModeNote ?? 'Interactive local shell'}
          </span>
        </div>
      )}
    </header>
  );
}
