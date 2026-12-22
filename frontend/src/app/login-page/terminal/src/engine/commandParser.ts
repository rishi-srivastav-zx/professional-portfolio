import {
  DEMO_PRIMARY_EMAIL,
  isAllowedDemoEmail,
  isValidEmailFormat,
  verifyDemoPassword,
} from '../config/demoCredentials';
import type {
  AuthStage,
  AuthState,
  CommandSuggestion,
  DirectoryItem,
  HelpRow,
  ParseResult,
  StatusRow,
} from '../types/terminal';

export const WELCOME_LINES = [
  'ACCESS:// TERMINAL',
  'Welcome, developer.',
  'Initialize your workspace to continue.',
];

export function getPromptForStage(stage: AuthStage): string {
  switch (stage) {
    case 'root':
      return 'guest@workspace:~$';
    case 'admin':
      return 'guest@workspace:~/admin$';
    case 'email':
      return 'guest@workspace:~/admin/email$';
    case 'password':
      return 'guest@workspace:~/admin/password$';
    case 'granted':
      return 'developer@workspace:~/ready$';
  }
}

export function getPathForStage(stage: AuthStage): string {
  switch (stage) {
    case 'root':
      return '~';
    case 'admin':
      return '~/admin';
    case 'email':
      return '~/admin/email';
    case 'password':
      return '~/admin/password';
    case 'granted':
      return '~/ready';
  }
}

export function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatUptime(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

export function getHelpRows(state: AuthState): HelpRow[] {
  return [
    {
      command: 'cd admin',
      description: 'Initialize the admin authentication directory',
      available: state.stage === 'root',
    },
    {
      command: 'cd email',
      description: 'Open email verification step inside admin',
      available: state.stage === 'admin' || state.stage === 'email',
    },
    {
      command: 'cd password',
      description: 'Open password step after email is verified',
      available:
        (state.stage === 'admin' || state.stage === 'email') && state.emailVerified,
    },
    {
      command: 'cd .. / exit',
      description: 'Return to the previous directory level',
      available: state.stage !== 'root',
    },
    {
      command: 'ls',
      description: 'List directories and unlock states',
      available: true,
    },
    {
      command: 'whoami',
      description: 'Display current workspace identity',
      available: true,
    },
    {
      command: 'status',
      description: 'Inspect authentication sequence progress',
      available: true,
    },
    {
      command: 'clear',
      description: 'Clear visible output (shortcut: Ctrl+L)',
      available: true,
    },
    {
      command: 'restart',
      description: 'Reset the demo session from the beginning',
      available: true,
    },
    {
      command: 'help',
      description: 'Display this command reference',
      available: true,
    },
  ];
}

export function getStatusRows(state: AuthState): StatusRow[] {
  return [
    {
      label: 'Directory',
      value: getPathForStage(state.stage),
      tone: 'accent',
    },
    {
      label: 'Identity',
      value: state.verifiedEmail ?? 'guest (unverified)',
      tone: state.verifiedEmail ? 'success' : 'muted',
    },
    {
      label: 'Email Check',
      value: state.emailVerified ? 'verified' : 'pending',
      tone: state.emailVerified ? 'success' : 'default',
    },
    {
      label: 'Password Check',
      value: state.stage === 'granted' ? 'verified' : state.emailVerified ? 'unlocked' : 'locked',
      tone:
        state.stage === 'granted'
          ? 'success'
          : state.emailVerified
            ? 'accent'
            : 'muted',
    },
    {
      label: 'Mode',
      value: 'Frontend-only demo (no backend auth)',
      tone: 'muted',
    },
  ];
}

export function getDirectoryItems(state: AuthState): DirectoryItem[] {
  if (state.stage === 'root') {
    return [
      {
        name: 'admin/',
        unlocked: true,
        completed: state.emailVerified,
        hint: 'Authentication workspace',
      },
    ];
  }
  if (state.stage === 'admin' || state.stage === 'email' || state.stage === 'password') {
    return [
      {
        name: 'email/',
        unlocked: true,
        completed: state.emailVerified,
        hint: state.emailVerified ? `Verified (${state.verifiedEmail})` : 'Enter allowed demo email',
      },
      {
        name: 'password/',
        unlocked: state.emailVerified,
        completed: false,
        hint: state.emailVerified ? 'Ready for passphrase' : 'Locked until email is verified',
      },
    ];
  }
  return [
    {
      name: 'workspace/',
      unlocked: true,
      completed: true,
      hint: 'Active demo session',
    },
  ];
}

export function getContextSuggestions(state: AuthState): CommandSuggestion[] {
  switch (state.stage) {
    case 'root':
      return [
        {
          label: 'cd admin',
          command: 'cd admin',
          description: 'Open admin directory',
          primary: true,
          executeOnClick: true,
        },
        {
          label: 'ls',
          command: 'ls',
          description: 'List directories',
          executeOnClick: true,
        },
        {
          label: 'help',
          command: 'help',
          description: 'Command reference',
          executeOnClick: true,
        },
        {
          label: 'status',
          command: 'status',
          description: 'Session status',
          executeOnClick: true,
        },
      ];
    case 'admin':
      if (!state.emailVerified) {
        return [
          {
            label: 'cd email',
            command: 'cd email',
            description: 'Start email step',
            primary: true,
            executeOnClick: true,
          },
          {
            label: 'ls',
            command: 'ls',
            description: 'Inspect directory',
            executeOnClick: true,
          },
          {
            label: 'status',
            command: 'status',
            description: 'Session status',
            executeOnClick: true,
          },
          {
            label: 'exit',
            command: 'exit',
            description: 'Return to ~',
            executeOnClick: true,
          },
        ];
      }
      return [
        {
          label: 'cd password',
          command: 'cd password',
          description: 'Continue to password',
          primary: true,
          executeOnClick: true,
        },
        {
          label: 'cd email',
          command: 'cd email',
          description: 'Change email',
          executeOnClick: true,
        },
        {
          label: 'status',
          command: 'status',
          description: 'Session status',
          executeOnClick: true,
        },
        {
          label: 'restart',
          command: 'restart',
          description: 'Restart demo',
          executeOnClick: true,
        },
      ];
    case 'email':
      if (state.emailVerified) {
        return [
          {
            label: 'cd password',
            command: 'cd password',
            description: 'Unlock password prompt',
            primary: true,
            executeOnClick: true,
          },
          {
            label: 'status',
            command: 'status',
            description: 'Session status',
            executeOnClick: true,
          },
          {
            label: 'whoami',
            command: 'whoami',
            description: 'Check identity',
            executeOnClick: true,
          },
          {
            label: 'exit',
            command: 'exit',
            description: 'Back to ~/admin',
            executeOnClick: true,
          },
        ];
      }
      return [
        {
          label: DEMO_PRIMARY_EMAIL,
          command: DEMO_PRIMARY_EMAIL,
          description: 'Use demo email',
          primary: true,
          executeOnClick: false,
        },
        {
          label: 'help',
          command: 'help',
          description: 'Command reference',
          executeOnClick: true,
        },
        {
          label: 'exit',
          command: 'exit',
          description: 'Back to ~/admin',
          executeOnClick: true,
        },
      ];
    case 'password':
      return [
        {
          label: 'Use demo password',
          command: '__FILL_DEMO_PASSWORD__',
          description: 'Fill demo passphrase into masked prompt',
          primary: true,
          executeOnClick: false,
        },
        {
          label: 'exit',
          command: 'exit',
          description: 'Back to ~/admin',
          executeOnClick: true,
        },
        {
          label: 'restart',
          command: 'restart',
          description: 'Restart demo',
          executeOnClick: true,
        },
      ];
    case 'granted':
      return [
        {
          label: 'restart',
          command: 'restart',
          description: 'Start a fresh session',
          primary: true,
          executeOnClick: true,
        },
        {
          label: 'status',
          command: 'status',
          description: 'View session summary',
          executeOnClick: true,
        },
        {
          label: 'whoami',
          command: 'whoami',
          description: 'Display identity',
          executeOnClick: true,
        },
      ];
  }
}

export function getAutocompleteCandidates(state: AuthState): string[] {
  if (state.stage === 'password') {
    return [];
  }
  const base = ['help', 'clear', 'whoami', 'status', 'exit', 'restart', 'ls', 'pwd', 'date'];
  if (state.stage === 'root') {
    return ['cd admin', ...base];
  }
  if (state.stage === 'admin') {
    const nav = state.emailVerified
      ? ['cd password', 'cd email', 'cd ..']
      : ['cd email', 'cd ..'];
    return [...nav, ...base];
  }
  if (state.stage === 'email') {
    const nav = state.emailVerified
      ? ['cd password', 'cd ..', 'cd ~']
      : [DEMO_PRIMARY_EMAIL, 'cd ..', 'cd ~'];
    return [...nav, ...base];
  }
  return ['restart', 'status', 'whoami', 'help', 'clear'];
}

export function getTabSuggestion(input: string, state: AuthState): string | null {
  if (!input || state.stage === 'password') {
    return null;
  }
  const lowered = input.toLowerCase();
  const candidates = getAutocompleteCandidates(state);
  const match = candidates.find(
    (cmd) => cmd.toLowerCase().startsWith(lowered) && cmd.toLowerCase() !== lowered,
  );
  return match ?? null;
}

const ESPRESSO_ASCII = [
  '      (  )   (   )  )',
  '       ) (   )  (  (',
  '       ______________',
  '    .-|              |',
  '   (  |  ACCESS://   |',
  '    `-\\    BREW      /',
  '       `------------`',
];

const RESERVED_IN_PASSWORD = new Set(['exit', 'restart', 'clear', 'cd ..', 'cd ~']);

export function parseCommand(rawInput: string, state: AuthState): ParseResult {
  const trimmed = rawInput.trim();
  const normalized = trimmed.toLowerCase().replace(/\s+/g, ' ');

  if (!trimmed) {
    return { type: 'noop' };
  }

  // In password mode, never leak plaintext in history or errors.
  if (state.stage === 'password') {
    if (RESERVED_IN_PASSWORD.has(normalized)) {
      if (normalized === 'clear') return { type: 'clear' };
      if (normalized === 'restart') return { type: 'restart' };
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: 'Returned to ~/admin.', tone: 'accent', prefix: '→' },
              {
                text: 'Run cd password when you are ready to try again.',
                tone: 'muted',
              },
            ],
          },
        ],
        nextState: { stage: 'admin' },
      };
    }

    return {
      type: 'verify-password',
      length: rawInput.length,
      isMatch: verifyDemoPassword(rawInput),
    };
  }

  // Global utility commands
  if (normalized === 'clear' || normalized === 'cls') {
    return { type: 'clear' };
  }

  if (normalized === 'restart' || normalized === 'reset') {
    return { type: 'restart' };
  }

  if (normalized === 'help' || normalized === '?' || normalized === '--help') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'help',
          helpRows: getHelpRows(state),
          helpNote:
            state.stage === 'email' && !state.emailVerified
              ? `Demo allowlist: ${DEMO_PRIMARY_EMAIL} · admin@workspace.dev · alex@terminal.io`
              : state.stage === 'root'
                ? 'Start the sequence by typing: cd admin'
                : 'Tip: Press Tab to autocomplete and Up/Down arrows to browse history.',
        },
      ],
    };
  }

  if (normalized === 'status') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'status',
          statusRows: getStatusRows(state),
        },
      ],
    };
  }

  if (normalized === 'whoami') {
    const line =
      state.stage === 'granted'
        ? `${state.verifiedEmail ?? 'developer'} (authenticated demo session)`
        : state.emailVerified && state.verifiedEmail
          ? `${state.verifiedEmail} (email verified · password pending)`
          : 'guest (unauthenticated session)';
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [
            { text: line, tone: state.emailVerified ? 'accent' : 'neutral' },
          ],
        },
      ],
    };
  }

  if (normalized === 'pwd') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [{ text: `/workspace/${getPathForStage(state.stage).replace(/^~\/?/, '')}`, tone: 'neutral' }],
        },
      ],
    };
  }

  if (normalized === 'ls' || normalized === 'dir' || normalized === 'ls -la') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'ls',
          directories: getDirectoryItems(state),
        },
      ],
    };
  }

  if (normalized === 'date') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [{ text: new Date().toString(), tone: 'neutral' }],
        },
      ],
    };
  }

  if (normalized.startsWith('echo ')) {
    const echoed = trimmed.slice(5);
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [{ text: echoed, tone: 'neutral' }],
        },
      ],
    };
  }

  // Hidden easter eggs
  if (normalized === 'coffee' || normalized === 'brew' || normalized === 'sudo coffee') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'ascii',
          asciiLines: ESPRESSO_ASCII,
          asciiCaption: 'Fresh pour-over ready. Daylight terminals run on caffeine, not neon.',
        },
      ],
    };
  }

  if (normalized === 'matrix' || normalized === 'hacker') {
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [
            {
              text: 'Dark-mode matrix declined.',
              tone: 'accent',
              prefix: '→',
            },
            {
              text: 'This workspace prefers crisp paper contrast, daylight clarity, and real typography.',
              tone: 'muted',
            },
          ],
        },
      ],
    };
  }

  if (normalized === 'sudo' || normalized.startsWith('sudo ')) {
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [
            {
              text: 'sudo is disabled in this browser-only workspace.',
              tone: 'error',
              prefix: '×',
            },
            {
              text: 'Nice try, though. Follow the standard directory sequence instead.',
              tone: 'muted',
            },
          ],
        },
      ],
      shake: true,
    };
  }

  // Exit / back navigation
  if (normalized === 'exit' || normalized === 'cd ..' || normalized === 'cd ../' || normalized === 'back') {
    if (state.stage === 'root') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              {
                text: 'Already at workspace root (~).',
                tone: 'muted',
              },
              {
                text: 'Run cd admin to begin or restart to clear the session.',
                tone: 'neutral',
              },
            ],
          },
        ],
      };
    }
    if (state.stage === 'admin') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: 'Returned to workspace root (~).', tone: 'accent', prefix: '→' },
            ],
          },
        ],
        nextState: { stage: 'root' },
      };
    }
    if (state.stage === 'email') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: 'Returned to ~/admin.', tone: 'accent', prefix: '→' },
              {
                text: state.emailVerified
                  ? 'Email verified. Enter cd password to continue.'
                  : 'Enter cd email to resume email verification.',
                tone: 'muted',
              },
            ],
          },
        ],
        nextState: { stage: 'admin' },
      };
    }
    if (state.stage === 'granted') {
      return { type: 'restart' };
    }
  }

  if (normalized === 'cd ~' || normalized === 'cd /' || normalized === 'cd') {
    if (state.stage === 'root') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [{ text: 'Already at ~. Run cd admin to continue.', tone: 'muted' }],
          },
        ],
      };
    }
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [{ text: 'Returned to workspace root (~).', tone: 'accent', prefix: '→' }],
        },
      ],
      nextState: { stage: 'root' },
    };
  }

  // Strict sequence commands
  if (normalized === 'cd admin' || normalized === 'cd admin/' || normalized === 'cd ~/admin') {
    if (state.stage === 'root') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: 'Admin directory initialized.', tone: 'success', prefix: '✓' },
              { text: 'Authentication workspace is ready.', tone: 'muted' },
            ],
          },
        ],
        nextState: { stage: 'admin' },
      };
    }
    if (state.stage === 'admin') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [{ text: 'Already inside ~/admin.', tone: 'muted' }],
          },
        ],
      };
    }
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [{ text: 'Returned to ~/admin.', tone: 'accent', prefix: '→' }],
        },
      ],
      nextState: { stage: 'admin' },
    };
  }

  if (normalized === 'cd email' || normalized === 'cd email/' || normalized === 'cd ~/admin/email') {
    if (state.stage === 'root') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              {
                text: 'Directory not accessible from ~.',
                tone: 'error',
                prefix: '×',
              },
              {
                text: 'Initialize admin first by running: cd admin',
                tone: 'muted',
              },
            ],
          },
        ],
        shake: true,
      };
    }
    if (state.stage === 'email') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              {
                text: state.emailVerified
                  ? 'Email already verified. Type cd password to proceed or enter another email.'
                  : 'Already inside ~/admin/email. Enter your email address.',
                tone: 'muted',
              },
            ],
          },
        ],
      };
    }
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [
            { text: 'Email authentication initialized.', tone: 'success', prefix: '✓' },
            { text: 'Enter your email address.', tone: 'muted' },
          ],
        },
      ],
      nextState: { stage: 'email' },
    };
  }

  if (normalized === 'cd password' || normalized === 'cd password/' || normalized === 'cd ~/admin/password') {
    if (state.stage === 'root') {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: 'Step locked: cannot jump directly to password.', tone: 'error', prefix: '×' },
              { text: 'Sequence required: cd admin → cd email → verify email → cd password', tone: 'muted' },
            ],
          },
        ],
        shake: true,
      };
    }
    if (!state.emailVerified) {
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: 'Password directory is locked.', tone: 'error', prefix: '×' },
              {
                text:
                  state.stage === 'email'
                    ? 'Enter a valid allowlisted email address first.'
                    : 'Verify your email address first via: cd email',
                tone: 'muted',
              },
            ],
          },
        ],
        shake: true,
      };
    }
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [
            { text: 'Password authentication initialized.', tone: 'success', prefix: '✓' },
            { text: 'Enter your password.', tone: 'muted' },
          ],
        },
      ],
      nextState: { stage: 'password' },
    };
  }

  // In email stage, interpret non-command input directly as an email submission
  if (state.stage === 'email') {
    // Catch mistyped cd commands politely
    if (normalized.startsWith('cd ')) {
      const target = trimmed.slice(3);
      return {
        type: 'output',
        entries: [
          {
            kind: 'lines',
            lines: [
              { text: `Directory not found: ${target}`, tone: 'error', prefix: '×' },
              {
                text: state.emailVerified
                  ? 'Available command: cd password'
                  : 'Enter your email address, or run cd .. to return.',
                tone: 'muted',
              },
            ],
          },
        ],
        shake: true,
      };
    }

    return {
      type: 'verify-email',
      email: trimmed,
    };
  }

  // Any other unknown cd path
  if (normalized.startsWith('cd ')) {
    const target = trimmed.slice(3);
    const nextHint =
      state.stage === 'root'
        ? 'cd admin'
        : state.emailVerified
          ? 'cd password'
          : 'cd email';
    return {
      type: 'output',
      entries: [
        {
          kind: 'lines',
          lines: [
            { text: `cd: no such directory: ${target}`, tone: 'error', prefix: '×' },
            { text: `Try: ${nextHint} (or run help to list commands)`, tone: 'muted' },
          ],
        },
      ],
      shake: true,
    };
  }

  // Fallback unknown command
  const hint =
    state.stage === 'root'
      ? 'cd admin'
      : state.stage === 'admin'
        ? state.emailVerified
          ? 'cd password'
          : 'cd email'
        : 'restart';

  return {
    type: 'output',
    entries: [
      {
        kind: 'lines',
        lines: [
          { text: `Command not found: ${trimmed}`, tone: 'error', prefix: '×' },
          { text: `Next expected command: ${hint} · Type help for all commands.`, tone: 'muted' },
        ],
      },
    ],
    shake: true,
  };
}

export function evaluateEmailVerification(email: string): {
  ok: boolean;
  reason?: 'format' | 'allowlist';
  normalized: string;
} {
  const normalized = email.trim().toLowerCase();
  if (!isValidEmailFormat(normalized)) {
    return { ok: false, reason: 'format', normalized };
  }
  if (!isAllowedDemoEmail(normalized)) {
    return { ok: false, reason: 'allowlist', normalized };
  }
  return { ok: true, normalized };
}
