import { useState } from 'react';
import { TerminalWindow } from './components/TerminalWindow';

export default function App() {
  const [isMaximized, setIsMaximized] = useState(false);

  return (
    <main className="terminal-grid-bg min-h-screen w-full flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="w-full max-w-[1280px] flex flex-col items-center">
        {/* Quiet editorial framing above the terminal */}
        <div
          className={`w-full mb-5 sm:mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 px-0.5 transition-all duration-200 ease-out ${
            isMaximized ? 'max-w-[1280px]' : 'max-w-[920px]'
          }`}
        >
          <div>
            <h1 className="font-sans text-[26px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-[1.15] text-[#252936] text-balance">
              Your login is not a form. It’s a command.
            </h1>
            <p className="font-sans text-[14px] sm:text-[15px] text-[#777E8C] mt-1.5">
              Navigate directories with your keyboard to unlock this local developer workspace.
            </p>
          </div>
          <span className="font-mono text-[11px] sm:text-[12px] text-[#777E8C] whitespace-nowrap shrink-0">
            Secure API · HttpOnly Session
          </span>
        </div>

        <TerminalWindow
          isMaximized={isMaximized}
          onToggleMaximize={() => setIsMaximized((prev) => !prev)}
        />
      </div>
    </main>
  );
}
