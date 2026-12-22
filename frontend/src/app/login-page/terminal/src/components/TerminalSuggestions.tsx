import { CornerDownLeft } from '../icons';
import type { CommandSuggestion } from '../types/terminal';

interface TerminalSuggestionsProps {
  suggestions: CommandSuggestion[];
  disabled: boolean;
  onSelect: (suggestion: CommandSuggestion) => void;
}

export function TerminalSuggestions({
  suggestions,
  disabled,
  onSelect,
}: TerminalSuggestionsProps) {
  return (
    <div className="border-t border-[#E8E9EC] bg-[#FBFBFA] px-4 sm:px-5 py-2.5">
      <div className="flex items-center gap-2 overflow-x-auto terminal-scrollbar pb-0.5 sm:pb-0">
        <span className="font-mono text-[11px] text-[#777E8C] shrink-0 pr-1 select-none">
          Suggested
        </span>
        {suggestions.map((suggestion) => (
          <button
            key={suggestion.label}
            type="button"
            disabled={disabled}
            onClick={() => onSelect(suggestion)}
            title={suggestion.description}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md font-mono text-[12px] whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#477BFF]/40 ${
              suggestion.primary
                ? 'bg-[#FFFFFF] border border-[#477BFF]/35 text-[#477BFF] hover:bg-[#477BFF]/5'
                : 'bg-transparent border border-transparent text-[#777E8C] hover:text-[#252936] hover:bg-[#FFFFFF] hover:border-[#E8E9EC]'
            }`}
          >
            <span>{suggestion.label}</span>
            {suggestion.primary && (
              <CornerDownLeft className="w-3 h-3 opacity-70" strokeWidth={1.75} />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
