import React, { useEffect, useRef, useState } from 'react';
import { getTabSuggestion } from '../engine/commandParser';
import type { AuthState } from '../types/terminal';

interface TerminalInputProps {
  prompt: string;
  value: string;
  state: AuthState;
  disabled: boolean;
  isPasswordMode: boolean;
  inputShakeKey: number;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (nextValue: string) => void;
  onSubmit: () => void;
  onHistoryUp: () => void;
  onHistoryDown: () => void;
  onClear: () => void;
  onCancelLine: () => void;
  onEscapePassword: () => void;
}

export function TerminalInput({
  prompt,
  value,
  state,
  disabled,
  isPasswordMode,
  inputShakeKey,
  inputRef,
  onChange,
  onSubmit,
  onHistoryUp,
  onHistoryDown,
  onClear,
  onCancelLine,
  onEscapePassword,
}: TerminalInputProps) {
  const [isFocused, setIsFocused] = useState(true);
  const [selectionIndex, setSelectionIndex] = useState(value.length);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const tabSuggestion = !isPasswordMode ? getTabSuggestion(value, state) : null;
  const ghostSuffix =
    tabSuggestion && tabSuggestion.toLowerCase().startsWith(value.toLowerCase())
      ? tabSuggestion.slice(value.length)
      : '';

  useEffect(() => {
    setSelectionIndex(value.length);
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onSubmit();
      return;
    }

    if (e.ctrlKey && (e.key === 'l' || e.key === 'L')) {
      e.preventDefault();
      onClear();
      return;
    }

    if (e.ctrlKey && (e.key === 'c' || e.key === 'C')) {
      e.preventDefault();
      onCancelLine();
      return;
    }

    if (e.key === 'Escape' && isPasswordMode) {
      e.preventDefault();
      onEscapePassword();
      return;
    }

    if (e.key === 'Tab') {
      if (tabSuggestion) {
        e.preventDefault();
        onChange(tabSuggestion);
      }
      return;
    }

    if (e.key === 'ArrowUp' && !isPasswordMode) {
      e.preventDefault();
      onHistoryUp();
      return;
    }

    if (e.key === 'ArrowDown' && !isPasswordMode) {
      e.preventDefault();
      onHistoryDown();
      return;
    }
  };

  const syncCaret = () => {
    const el = inputRef.current;
    if (el && el.selectionStart !== null) {
      setSelectionIndex(el.selectionStart);
    }
  };

  const showPassword = isPasswordMode && value.startsWith('!');
  const displayText = isPasswordMode && !showPassword ? '•'.repeat(value.length) : value;
  const safeIndex = Math.max(0, Math.min(selectionIndex, displayText.length));
  const beforeCaret = displayText.slice(0, safeIndex);
  const afterCaret = displayText.slice(safeIndex);

  const placeholderText =
    state.stage === 'password'
      ? 'Enter password (start with ! to show)'
      : state.stage === 'email' && !state.emailVerified
        ? 'developer@example.com'
        : state.stage === 'root'
          ? 'cd admin'
          : state.stage === 'admin'
            ? state.emailVerified
              ? 'cd password'
              : 'cd email'
            : 'cd password';

  return (
    <div
      ref={wrapperRef}
      key={inputShakeKey > 0 ? `shake-${inputShakeKey}` : 'input-row'}
      onClick={() => inputRef.current?.focus()}
      className={`relative flex flex-wrap sm:flex-nowrap items-baseline gap-x-2 gap-y-1 pt-3 font-mono text-[13px] sm:text-[14px] leading-[1.65] cursor-text ${
        inputShakeKey > 0 ? 'animate-error-shake' : ''
      }`}
    >
      <span className="text-[#477BFF] font-medium shrink-0 select-none">
        {prompt}
      </span>

      <div className="relative flex-1 min-w-[160px] min-h-[24px] flex items-center">
        {/* Native input captures real keyboard, mobile IME, paste, and screen reader focus */}
        <input
          ref={inputRef}
          type={isPasswordMode && !showPassword ? 'password' : 'text'}
          value={value}
          disabled={disabled}
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          aria-label={isPasswordMode ? 'Password command input' : 'Terminal command input'}
          onChange={(e) => {
            onChange(e.target.value);
            setSelectionIndex(e.target.selectionStart ?? e.target.value.length);
          }}
          onKeyDown={handleKeyDown}
          onKeyUp={syncCaret}
          onClick={syncCaret}
          onSelect={syncCaret}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="absolute inset-0 w-full h-full opacity-0 text-[16px] sm:text-[14px] cursor-text bg-transparent border-0 outline-none disabled:cursor-wait"
        />

        {/* Visual rendered line with crisp blinking cursor and ghost completion */}
        <div
          aria-hidden="true"
          className={`pointer-events-none flex items-center flex-wrap whitespace-pre-wrap break-all w-full ${
            isPasswordMode && !showPassword ? 'tracking-[0.18em]' : ''
          }`}
        >
          {value.length === 0 ? (
            <>
              {isFocused && !disabled && (
                <span className="inline-block w-[7px] h-[16px] bg-[#477BFF] mr-1 rounded-[1px] animate-cursor-blink shrink-0" />
              )}
              <span className="text-[#B4B9C4] tracking-normal font-normal">
                {disabled ? '' : placeholderText}
              </span>
            </>
          ) : (
            <>
              <span className="text-[#252936]">{beforeCaret}</span>
              {isFocused && !disabled && (
                <span className="inline-block w-[2px] h-[16px] bg-[#477BFF] mx-[1px] rounded-[1px] animate-cursor-blink shrink-0" />
              )}
              <span className="text-[#252936]">{afterCaret}</span>
              {ghostSuffix && safeIndex === displayText.length && (
                <span className="text-[#B4B9C4]">{ghostSuffix}</span>
              )}
            </>
          )}
        </div>
      </div>

      {ghostSuffix && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (tabSuggestion) {
              onChange(tabSuggestion);
              inputRef.current?.focus();
            }
          }}
          className="hidden sm:inline-flex items-center shrink-0 text-[11px] font-mono text-[#777E8C] hover:text-[#477BFF] transition-colors cursor-pointer"
        >
          Tab ↵
        </button>
      )}

      {isPasswordMode && !disabled && (
        <span className="hidden sm:inline text-[11px] font-mono text-[#777E8C] shrink-0">
          Esc to go back
        </span>
      )}
    </div>
  );
}
