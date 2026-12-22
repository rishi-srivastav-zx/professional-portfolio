import { useCallback, useEffect, useRef, useState } from 'react';
import { DEMO_PASSWORD, DEMO_PRIMARY_EMAIL } from '../config/demoCredentials';
import {
  evaluateEmailVerification,
  formatClock,
  formatUptime,
  getContextSuggestions,
  getPromptForStage,
  parseCommand,
} from '../engine/commandParser';
import type { AuthState, CommandSuggestion, TerminalEntry } from '../types/terminal';
import { AccessGranted } from './AccessGranted';
import { StatusStrip } from './StatusStrip';
import { TerminalHeader } from './TerminalHeader';
import { TerminalInput } from './TerminalInput';
import { TerminalOutput } from './TerminalOutput';
import { TerminalSuggestions } from './TerminalSuggestions';

function createInitialAuthState(): AuthState {
  return {
    stage: 'root',
    emailVerified: false,
    verifiedEmail: null,
    failedEmailAttempts: 0,
    failedPasswordAttempts: 0,
    sessionStartedAt: Date.now(),
  };
}

let entryCounter = 0;
function nextId(): string {
  entryCounter += 1;
  return `entry-${entryCounter}`;
}

interface TerminalWindowProps {
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
}

export function TerminalWindow({
  isMaximized: controlledMaximized,
  onToggleMaximize,
}: TerminalWindowProps = {}) {
  const [authState, setAuthState] = useState<AuthState>(createInitialAuthState);
  const [entries, setEntries] = useState<TerminalEntry[]>([]);
  const [showWelcome, setShowWelcome] = useState(true);
  const [bootKey, setBootKey] = useState(0);

  const [inputValue, setInputValue] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  const [draftBeforeHistory, setDraftBeforeHistory] = useState('');

  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyingLabel, setVerifyingLabel] = useState('');
  const [showGrantedCard, setShowGrantedCard] = useState(false);

  const [isMinimized, setIsMinimized] = useState(false);
  const [internalMaximized, setInternalMaximized] = useState(false);
  const isMaximized = controlledMaximized ?? internalMaximized;
  const toggleMaximize = onToggleMaximize ?? (() => setInternalMaximized((prev) => !prev));
  const [inputShakeKey, setInputShakeKey] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [titleModeNote, setTitleModeNote] = useState<string | null>(null);
  const [titleClicks, setTitleClicks] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const pendingTimersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
    pendingTimersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, delayMs: number) => {
    const id = window.setTimeout(() => {
      pendingTimersRef.current = pendingTimersRef.current.filter((item) => item !== id);
      fn();
    }, delayMs);
    pendingTimersRef.current.push(id);
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearInterval(interval);
      clearPendingTimers();
    };
  }, [clearPendingTimers]);

  // Smooth scroll to latest output when history or verification changes
  useEffect(() => {
    if (isMinimized || showGrantedCard) return;
    const container = scrollAreaRef.current;
    if (!container) return;
    requestAnimationFrame(() => {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    });
  }, [entries, isVerifying, isMinimized, showGrantedCard]);

  const appendEntries = useCallback(
    (newEntries: Array<Omit<TerminalEntry, 'id' | 'timestamp'>>) => {
      const stamp = formatClock(new Date());
      setEntries((prev) => [
        ...prev,
        ...newEntries.map((item) => ({
          ...item,
          id: nextId(),
          timestamp: stamp,
        })),
      ]);
    },
    [],
  );

  const focusPrompt = useCallback(() => {
    if (isMinimized || showGrantedCard) return;
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [isMinimized, showGrantedCard]);

  const handleRestart = useCallback(() => {
    clearPendingTimers();
    setAuthState(createInitialAuthState());
    setEntries([]);
    setShowWelcome(true);
    setBootKey((k) => k + 1);
    setInputValue('');
    setHistoryIndex(null);
    setDraftBeforeHistory('');
    setIsVerifying(false);
    setVerifyingLabel('');
    setShowGrantedCard(false);
    setIsMinimized(false);
    setInputShakeKey(0);
    setCopiedId(null);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, [clearPendingTimers]);

  const handleClear = useCallback(() => {
    setEntries([]);
    setShowWelcome(false);
    focusPrompt();
  }, [focusPrompt]);

  const executeCommand = useCallback(
    (rawCommand: string) => {
      if (isVerifying) return;
      const prompt = getPromptForStage(authState.stage);
      const isPasswordMode = authState.stage === 'password';
      const trimmed = rawCommand.trim();

      if (!trimmed) {
        appendEntries([{ kind: 'command', prompt, commandText: '' }]);
        setInputValue('');
        return;
      }

      // Parse before recording history so reserved control commands behave cleanly
      const result = parseCommand(rawCommand, authState);

      if (result.type === 'noop') {
        setInputValue('');
        return;
      }

      if (result.type === 'clear') {
        setInputValue('');
        setHistoryIndex(null);
        handleClear();
        return;
      }

      if (result.type === 'restart') {
        handleRestart();
        return;
      }

      // Record non-password commands in history for Up/Down arrows
      if (!isPasswordMode) {
        setCommandHistory((prev) => {
          if (prev[prev.length - 1] === trimmed) return prev;
          return [...prev.slice(-49), trimmed];
        });
      }
      setHistoryIndex(null);
      setDraftBeforeHistory('');
      setInputValue('');

      if (result.type === 'verify-email') {
        appendEntries([
          { kind: 'command', prompt, commandText: trimmed, isMasked: false },
        ]);
        setIsVerifying(true);
        setVerifyingLabel('Verifying email address...');

        scheduleTimer(() => {
          const outcome = evaluateEmailVerification(result.email);
          setIsVerifying(false);
          setVerifyingLabel('');

          if (!outcome.ok) {
            setInputShakeKey((k) => k + 1);
            setAuthState((prev) => ({
              ...prev,
              failedEmailAttempts: prev.failedEmailAttempts + 1,
            }));
            appendEntries([
              {
                kind: 'lines',
                shouldShake: true,
                lines:
                  outcome.reason === 'format'
                    ? [
                        {
                          text: 'Invalid email format.',
                          tone: 'error',
                          prefix: '×',
                        },
                        {
                          text: `Please enter a valid address (example: ${DEMO_PRIMARY_EMAIL}).`,
                          tone: 'muted',
                        },
                      ]
                    : [
                        {
                          text: `Email not recognized in demo allowlist: ${outcome.normalized}`,
                          tone: 'error',
                          prefix: '×',
                        },
                        {
                          text: `Try ${DEMO_PRIMARY_EMAIL} or open "Demo credentials" below.`,
                          tone: 'muted',
                        },
                      ],
              },
            ]);
          } else {
            setAuthState((prev) => ({
              ...prev,
              emailVerified: true,
              verifiedEmail: outcome.normalized,
            }));
            appendEntries([
              {
                kind: 'lines',
                lines: [
                  {
                    text: `Email verified: ${outcome.normalized}`,
                    tone: 'success',
                    prefix: '✓',
                  },
                  {
                    text: 'Next step unlocked. Enter cd password to continue.',
                    tone: 'accent',
                    prefix: '→',
                  },
                ],
              },
            ]);
          }
          focusPrompt();
        }, 560);
        return;
      }

      if (result.type === 'verify-password') {
        // Mask echo using placeholder bullets of typed length; never store raw password
        appendEntries([
          {
            kind: 'command',
            prompt,
            commandText: '*'.repeat(Math.max(1, result.length)),
            isMasked: true,
          },
        ]);
        setIsVerifying(true);
        setVerifyingLabel('Validating passphrase...');

        scheduleTimer(() => {
          if (!result.isMatch) {
            setIsVerifying(false);
            setVerifyingLabel('');
            setInputShakeKey((k) => k + 1);
            setAuthState((prev) => ({
              ...prev,
              failedPasswordAttempts: prev.failedPasswordAttempts + 1,
            }));
            appendEntries([
              {
                kind: 'lines',
                shouldShake: true,
                lines: [
                  {
                    text: 'Incorrect password. Please try again.',
                    tone: 'error',
                    prefix: '×',
                  },
                  {
                    text: 'Hint: open "Demo credentials" below or press Esc to go back.',
                    tone: 'muted',
                  },
                ],
              },
            ]);
            focusPrompt();
            return;
          }

          setVerifyingLabel('Preparing workspace...');
          scheduleTimer(() => {
            setIsVerifying(false);
            setVerifyingLabel('');
            setAuthState((prev) => ({
              ...prev,
              stage: 'granted',
            }));
            appendEntries([
              {
                kind: 'lines',
                lines: [
                  {
                    text: 'Credentials accepted (frontend demo).',
                    tone: 'success',
                    prefix: '✓',
                  },
                  {
                    text: 'ACCESS GRANTED — Welcome back, developer.',
                    tone: 'accent',
                    prefix: '→',
                  },
                ],
              },
            ]);
            setShowGrantedCard(true);
          }, 520);
        }, 520);
        return;
      }

      // Standard synchronous command output
      const normalizedCmd = trimmed.toLowerCase().replace(/\s+/g, ' ');
      appendEntries([
        {
          kind: 'command',
          prompt,
          commandText: isPasswordMode ? normalizedCmd : trimmed,
          isMasked: false,
        },
        ...result.entries.map((entry) => ({
          ...entry,
          shouldShake: result.shake,
        })),
      ]);

      if (result.shake) {
        setInputShakeKey((k) => k + 1);
      }

      if (result.nextState) {
        setAuthState((prev) => ({ ...prev, ...result.nextState }));
        if (result.nextState.stage !== 'granted') {
          setShowGrantedCard(false);
        }
      }

      focusPrompt();
    },
    [authState, isVerifying, appendEntries, scheduleTimer, handleClear, handleRestart, focusPrompt],
  );

  const handleSubmit = () => {
    executeCommand(inputValue);
  };

  const handleHistoryUp = () => {
    if (commandHistory.length === 0) return;
    if (historyIndex === null) {
      setDraftBeforeHistory(inputValue);
      const nextIdx = commandHistory.length - 1;
      setHistoryIndex(nextIdx);
      setInputValue(commandHistory[nextIdx]);
    } else if (historyIndex > 0) {
      const nextIdx = historyIndex - 1;
      setHistoryIndex(nextIdx);
      setInputValue(commandHistory[nextIdx]);
    }
  };

  const handleHistoryDown = () => {
    if (historyIndex === null) return;
    if (historyIndex < commandHistory.length - 1) {
      const nextIdx = historyIndex + 1;
      setHistoryIndex(nextIdx);
      setInputValue(commandHistory[nextIdx]);
    } else {
      setHistoryIndex(null);
      setInputValue(draftBeforeHistory);
    }
  };

  const handleCancelLine = () => {
    const prompt = getPromptForStage(authState.stage);
    const display =
      authState.stage === 'password'
        ? `${'•'.repeat(inputValue.length)}^C`
        : `${inputValue}^C`;
    appendEntries([
      {
        kind: 'command',
        prompt,
        commandText: display,
        isMasked: false,
      },
    ]);
    setInputValue('');
    setHistoryIndex(null);
  };

  const handleEscapePassword = () => {
    if (authState.stage === 'password') {
      executeCommand('exit');
    }
  };

  const handleSuggestionSelect = (suggestion: CommandSuggestion) => {
    if (suggestion.command === '__FILL_DEMO_PASSWORD__') {
      setInputValue(DEMO_PASSWORD);
      focusPrompt();
      return;
    }

    if (suggestion.executeOnClick) {
      executeCommand(suggestion.command);
    } else {
      setInputValue(suggestion.command);
      focusPrompt();
    }
  };

  const handleQuickFill = (command: string) => {
    setInputValue(command);
    focusPrompt();
  };

  const handleCopyCommand = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => undefined);
    setCopiedId(id);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === id ? null : prev));
    }, 1500);
  };

  const handleTitleClick = () => {
    const notes = [
      'Interactive local shell',
      'Tip: try "coffee" or "matrix"',
      'No backend · 100% browser state',
    ];
    const next = (titleClicks + 1) % notes.length;
    setTitleClicks(next);
    setTitleModeNote(notes[next]);
  };

  const currentPrompt = getPromptForStage(authState.stage);
  const suggestions = getContextSuggestions(authState);
  const sessionDuration = formatUptime(now.getTime() - authState.sessionStartedAt);

  return (
    <div
      className={`w-full transition-all duration-200 ease-out ${
        isMaximized
          ? 'max-w-[1280px]'
          : 'max-w-[920px]'
      }`}
    >
      <section
        aria-label="ACCESS Terminal"
        className="rounded-xl border border-[#E8E9EC] bg-[#FFFFFF] terminal-surface-shadow overflow-hidden"
      >
        <TerminalHeader
          stage={authState.stage}
          emailVerified={authState.emailVerified}
          isMinimized={isMinimized}
          isMaximized={isMaximized}
          now={now}
          sessionStartedAt={authState.sessionStartedAt}
          onToggleMinimize={() => setIsMinimized((prev) => !prev)}
          onToggleMaximize={() => {
            setIsMinimized(false);
            toggleMaximize();
          }}
          onResetSession={handleRestart}
          onTitleClick={handleTitleClick}
          onFocusPrompt={focusPrompt}
          titleModeNote={titleModeNote}
        />

        {!isMinimized && (
          <>
            {showGrantedCard ? (
              <AccessGranted
                verifiedEmail={authState.verifiedEmail}
                sessionTime={sessionDuration}
                onRestart={handleRestart}
                onReturnToShell={() => {
                  setShowGrantedCard(false);
                  focusPrompt();
                }}
              />
            ) : (
              <>
                <div
                  ref={scrollAreaRef}
                  onClick={focusPrompt}
                  className={`overflow-y-auto terminal-scrollbar px-4 sm:px-7 py-5 sm:py-6 cursor-text transition-all duration-200 ${
                    isMaximized
                      ? 'h-[62vh] min-h-[420px]'
                      : 'h-[430px] sm:h-[460px]'
                  }`}
                >
                  <TerminalOutput
                    entries={entries}
                    showWelcome={showWelcome}
                    bootKey={bootKey}
                    isVerifying={isVerifying}
                    verifyingLabel={verifyingLabel}
                    onCopyCommand={handleCopyCommand}
                    copiedId={copiedId}
                    onQuickFill={handleQuickFill}
                  />

                  <TerminalInput
                    prompt={currentPrompt}
                    value={inputValue}
                    state={authState}
                    disabled={isVerifying}
                    isPasswordMode={authState.stage === 'password'}
                    inputShakeKey={inputShakeKey}
                    inputRef={inputRef}
                    onChange={setInputValue}
                    onSubmit={handleSubmit}
                    onHistoryUp={handleHistoryUp}
                    onHistoryDown={handleHistoryDown}
                    onClear={handleClear}
                    onCancelLine={handleCancelLine}
                    onEscapePassword={handleEscapePassword}
                  />
                </div>

                <TerminalSuggestions
                  suggestions={suggestions}
                  disabled={isVerifying}
                  onSelect={handleSuggestionSelect}
                />
              </>
            )}
          </>
        )}

        {isMinimized && (
          <div className="px-5 py-3.5 bg-[#FBFBFA] flex items-center justify-between gap-4 font-mono text-[12px] text-[#777E8C]">
            <span>Session paused in {currentPrompt}</span>
            <button
              type="button"
              onClick={() => {
                setIsMinimized(false);
                requestAnimationFrame(() => inputRef.current?.focus());
              }}
              className="text-[#477BFF] hover:underline font-medium cursor-pointer"
            >
              Restore
            </button>
          </div>
        )}
      </section>

      <StatusStrip stage={authState.stage} />
    </div>
  );
}
