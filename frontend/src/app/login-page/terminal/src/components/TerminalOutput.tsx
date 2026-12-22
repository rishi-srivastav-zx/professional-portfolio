import { useEffect, useState } from 'react';
import { Check, Copy, Lock, Unlock } from '../icons';
import { WELCOME_LINES } from '../engine/commandParser';
import type { EntryTone, TerminalEntry } from '../types/terminal';

interface WelcomeBannerProps {
  bootKey: number;
  onBootComplete?: () => void;
}

const TOTAL_WELCOME_CHARS = WELCOME_LINES.reduce((sum, line) => sum + line.length, 0);

function WelcomeBanner({ bootKey, onBootComplete }: WelcomeBannerProps) {
  const [typedCount, setTypedCount] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return TOTAL_WELCOME_CHARS;
    }
    return 0;
  });

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setTypedCount(TOTAL_WELCOME_CHARS);
      onBootComplete?.();
      return;
    }

    setTypedCount(0);
    let current = 0;
    const timer = window.setInterval(() => {
      current += 2;
      if (current >= TOTAL_WELCOME_CHARS) {
        setTypedCount(TOTAL_WELCOME_CHARS);
        window.clearInterval(timer);
        onBootComplete?.();
      } else {
        setTypedCount(current);
      }
    }, 18);

    return () => window.clearInterval(timer);
  }, [bootKey, onBootComplete]);

  let remaining = typedCount;
  const renderedLines = WELCOME_LINES.map((line) => {
    if (remaining <= 0) return '';
    const slice = line.slice(0, remaining);
    remaining -= line.length;
    return slice;
  });

  const isTyping = typedCount < TOTAL_WELCOME_CHARS;

  return (
    <div className="pb-5 mb-5 border-b border-[#E8E9EC]">
      <div className="font-mono text-[15px] sm:text-[17px] font-semibold tracking-[0.04em] text-[#252936] min-h-[1.5em]">
        {renderedLines[0]}
        {isTyping && renderedLines[1].length === 0 && (
          <span className="inline-block w-[7px] h-[15px] bg-[#477BFF] ml-1 align-middle" />
        )}
      </div>
      <div className="font-mono text-[13px] sm:text-[14px] text-[#252936] mt-1.5 min-h-[1.45em]">
        {renderedLines[1]}
        {isTyping &&
          renderedLines[1].length > 0 &&
          renderedLines[2].length === 0 && (
            <span className="inline-block w-[7px] h-[14px] bg-[#477BFF] ml-1 align-middle" />
          )}
      </div>
      <div className="font-mono text-[13px] sm:text-[14px] text-[#777E8C] mt-0.5 min-h-[1.45em]">
        {renderedLines[2]}
        {isTyping && renderedLines[2].length > 0 && (
          <span className="inline-block w-[7px] h-[14px] bg-[#477BFF] ml-1 align-middle" />
        )}
      </div>
      <p className="font-mono text-[11px] sm:text-[12px] text-[#777E8C] mt-3">
        Type <span className="text-[#477BFF] font-medium">cd admin</span> to start, or{' '}
        <span className="text-[#252936]">help</span> for available commands.
      </p>
    </div>
  );
}

const TONE_CLASS: Record<EntryTone, string> = {
  neutral: 'text-[#252936]',
  muted: 'text-[#777E8C]',
  accent: 'text-[#477BFF]',
  success: 'text-[#259B69]',
  error: 'text-[#E45C61]',
  command: 'text-[#252936] font-medium',
};

interface TerminalOutputProps {
  entries: TerminalEntry[];
  showWelcome: boolean;
  bootKey: number;
  isVerifying: boolean;
  verifyingLabel: string;
  onCopyCommand: (text: string, id: string) => void;
  copiedId: string | null;
  onQuickFill: (command: string) => void;
}

export function TerminalOutput({
  entries,
  showWelcome,
  bootKey,
  isVerifying,
  verifyingLabel,
  onCopyCommand,
  copiedId,
  onQuickFill,
}: TerminalOutputProps) {
  return (
    <div className="space-y-3 font-mono text-[13px] sm:text-[14px] leading-[1.65]">
      {showWelcome && <WelcomeBanner bootKey={bootKey} />}

      {entries.map((entry) => {
        if (entry.kind === 'command') {
          const canCopy = !entry.isMasked && Boolean(entry.commandText);
          return (
            <div
              key={entry.id}
              className="group flex items-start justify-between gap-3 pt-1 animate-entry-in"
            >
              <div className="flex flex-wrap items-baseline gap-x-2 min-w-0 break-all">
                <span className="text-[#777E8C] shrink-0 select-none">
                  {entry.prompt}
                </span>
                <span
                  className={
                    entry.isMasked
                      ? 'text-[#252936] tracking-[0.18em]'
                      : 'text-[#252936] font-medium'
                  }
                >
                  {entry.isMasked
                    ? '•'.repeat(Math.max(1, entry.commandText?.length ?? 0))
                    : entry.commandText}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 pt-0.5">
                {canCopy && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCopyCommand(entry.commandText ?? '', entry.id);
                    }}
                    className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 inline-flex items-center gap-1 text-[11px] text-[#777E8C] hover:text-[#477BFF] transition-opacity cursor-pointer"
                    aria-label={`Copy command ${entry.commandText}`}
                    title="Copy command"
                  >
                    {copiedId === entry.id ? (
                      <>
                        <Check className="w-3 h-3 text-[#259B69]" />
                        <span className="text-[#259B69]">Copied</span>
                      </>
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                )}
                <span className="hidden sm:inline text-[11px] text-[#9AA0AC] tabular-nums select-none">
                  {entry.timestamp}
                </span>
              </div>
            </div>
          );
        }

        if (entry.kind === 'lines') {
          return (
            <div
              key={entry.id}
              className={`space-y-0.5 pl-0 sm:pl-1 animate-entry-in ${
                entry.shouldShake ? 'animate-error-shake' : ''
              }`}
            >
              {entry.lines?.map((line, i) => (
                <div
                  key={`${entry.id}-${i}`}
                  className={`flex items-start gap-2 ${TONE_CLASS[line.tone]}`}
                >
                  {line.prefix && (
                    <span className="shrink-0 select-none font-semibold" aria-hidden="true">
                      {line.prefix}
                    </span>
                  )}
                  <span className="min-w-0 break-words">{line.text}</span>
                </div>
              ))}
            </div>
          );
        }

        if (entry.kind === 'help' && entry.helpRows) {
          return (
            <div
              key={entry.id}
              className="my-2 border border-[#E8E9EC] rounded-lg bg-[#FBFBFA] p-3.5 sm:p-4 animate-entry-in"
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-[#E8E9EC]">
                <span className="text-[12px] font-semibold text-[#252936]">
                  Command Reference
                </span>
                <span className="text-[11px] text-[#777E8C]">
                  Click a command to insert
                </span>
              </div>
              <div className="grid grid-cols-1 gap-y-1.5">
                {entry.helpRows.map((row) => (
                  <div
                    key={row.command}
                    className="grid grid-cols-1 sm:grid-cols-[150px_1fr] gap-0.5 sm:gap-4 items-baseline text-[12px] sm:text-[13px]"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickFill(row.command.split(' / ')[0]);
                      }}
                      className={`text-left font-medium hover:underline underline-offset-4 cursor-pointer w-fit ${
                        row.available ? 'text-[#477BFF]' : 'text-[#252936]'
                      }`}
                    >
                      {row.command}
                    </button>
                    <span className="text-[#777E8C]">{row.description}</span>
                  </div>
                ))}
              </div>
              {entry.helpNote && (
                <p className="mt-3 pt-2.5 border-t border-[#E8E9EC] text-[11px] sm:text-[12px] text-[#777E8C]">
                  {entry.helpNote}
                </p>
              )}
            </div>
          );
        }

        if (entry.kind === 'status' && entry.statusRows) {
          return (
            <div
              key={entry.id}
              className="my-2 border border-[#E8E9EC] rounded-lg bg-[#FBFBFA] p-3.5 sm:p-4 animate-entry-in"
            >
              <div className="text-[12px] font-semibold text-[#252936] pb-2 mb-2 border-b border-[#E8E9EC]">
                Session Status
              </div>
              <dl className="grid grid-cols-1 gap-1.5 text-[12px] sm:text-[13px]">
                {entry.statusRows.map((row) => {
                  const valClass =
                    row.tone === 'success'
                      ? 'text-[#259B69] font-medium'
                      : row.tone === 'accent'
                        ? 'text-[#477BFF] font-medium'
                        : row.tone === 'error'
                          ? 'text-[#E45C61]'
                          : row.tone === 'muted'
                            ? 'text-[#777E8C]'
                            : 'text-[#252936]';
                  return (
                    <div
                      key={row.label}
                      className="grid grid-cols-[120px_1fr] sm:grid-cols-[150px_1fr] gap-2 items-baseline"
                    >
                      <dt className="text-[#777E8C]">{row.label}</dt>
                      <dd className={`${valClass} break-words`}>{row.value}</dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          );
        }

        if (entry.kind === 'ls' && entry.directories) {
          return (
            <div
              key={entry.id}
              className="my-1.5 space-y-1.5 pl-0 sm:pl-1 animate-entry-in"
            >
              {entry.directories.map((dir) => (
                <div
                  key={dir.name}
                  className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[13px]"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 font-medium min-w-[116px] ${
                      dir.completed
                        ? 'text-[#259B69]'
                        : dir.unlocked
                          ? 'text-[#477BFF]'
                          : 'text-[#777E8C]'
                    }`}
                  >
                    {dir.unlocked ? (
                      <Unlock className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 shrink-0" />
                    )}
                    {dir.name}
                  </span>
                  <span className="text-[#777E8C] text-[12px]">{dir.hint}</span>
                </div>
              ))}
            </div>
          );
        }

        if (entry.kind === 'ascii' && entry.asciiLines) {
          return (
            <div
              key={entry.id}
              className="my-2 border border-[#E8E9EC] rounded-lg bg-[#FBFBFA] p-4 animate-entry-in"
            >
              <pre className="text-[12px] leading-[1.35] text-[#252936] overflow-x-auto">
                {entry.asciiLines.join('\n')}
              </pre>
              {entry.asciiCaption && (
                <p className="mt-2.5 text-[12px] text-[#777E8C]">
                  {entry.asciiCaption}
                </p>
              )}
            </div>
          );
        }

        return null;
      })}

      {isVerifying && (
        <div className="pt-1 space-y-2 animate-entry-in">
          <div className="flex items-center gap-2 text-[#477BFF] text-[13px]">
            <span className="font-medium">{verifyingLabel}</span>
          </div>
          <div className="h-[2px] w-48 max-w-full bg-[#E8E9EC] rounded-full overflow-hidden">
            <div className="h-full w-20 bg-[#477BFF] rounded-full animate-verify-bar" />
          </div>
        </div>
      )}
    </div>
  );
}
