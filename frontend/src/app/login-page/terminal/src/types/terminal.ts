export type AuthStage = 'root' | 'admin' | 'email' | 'password' | 'granted';

export type EntryTone =
  | 'neutral'
  | 'muted'
  | 'accent'
  | 'success'
  | 'error'
  | 'command';

export interface HelpRow {
  command: string;
  description: string;
  available: boolean;
}

export interface StatusRow {
  label: string;
  value: string;
  tone?: 'default' | 'accent' | 'success' | 'error' | 'muted';
}

export interface DirectoryItem {
  name: string;
  unlocked: boolean;
  completed?: boolean;
  hint: string;
}

export interface TerminalEntry {
  id: string;
  kind: 'command' | 'lines' | 'help' | 'status' | 'ls' | 'ascii' | 'verifying';
  timestamp: string;
  prompt?: string;
  commandText?: string;
  isMasked?: boolean;
  lines?: Array<{
    text: string;
    tone: EntryTone;
    prefix?: string;
  }>;
  helpRows?: HelpRow[];
  helpNote?: string;
  statusRows?: StatusRow[];
  directories?: DirectoryItem[];
  asciiLines?: string[];
  asciiCaption?: string;
  shouldShake?: boolean;
}

export interface AuthState {
  stage: AuthStage;
  emailVerified: boolean;
  verifiedEmail: string | null;
  failedEmailAttempts: number;
  failedPasswordAttempts: number;
  sessionStartedAt: number;
}

export interface CommandSuggestion {
  label: string;
  command: string;
  description: string;
  primary?: boolean;
  executeOnClick?: boolean;
}

export type ParseResult =
  | { type: 'noop' }
  | { type: 'clear' }
  | { type: 'restart' }
  | { type: 'verify-email'; email: string }
  | { type: 'verify-password'; length: number; isMatch: boolean }
  | {
      type: 'output';
      entries: Omit<TerminalEntry, 'id' | 'timestamp'>[];
      nextState?: Partial<AuthState>;
      shake?: boolean;
    };
