'use client';

import React, { useState, useRef, useEffect, KeyboardEvent } from 'react';

interface TerminalLine {
  type: 'input' | 'output' | 'error';
  content: string;
}

interface TerminalProps {
  prompt?: string;
  welcomeMessage?: string;
  onCommand?: (command: string) => string | Promise<string>;
  className?: string;
}

export default function Hack({
  prompt = '$ ',
  welcomeMessage = 'Welcome to the terminal. Type "help" for available commands.',
  onCommand,
  className = '',
}: TerminalProps) {
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'output', content: welcomeMessage },
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  // Focus input when clicking anywhere in terminal
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Default command handler
  const defaultCommandHandler = (cmd: string): string => {
    const trimmedCmd = cmd.trim().toLowerCase();
    
    switch (trimmedCmd) {
      case 'help':
        return 'Available commands:\n  help     - Show this help message\n  clear    - Clear the terminal\n  echo     - Echo back the arguments\n  date     - Show current date and time\n  whoami   - Display current user info';
      case 'clear':
        setLines([]);
        return '';
      case 'date':
        return new Date().toString();
      case 'whoami':
        return 'guest@terminal';
      case '':
        return '';
      default:
        if (trimmedCmd.startsWith('echo ')) {
          return cmd.substring(5);
        }
        return `Command not found: ${cmd}. Type "help" for available commands.`;
    }
  };

  const handleCommand = async (cmd: string) => {
    if (!cmd.trim()) {
      setLines((prev) => [...prev, { type: 'input', content: `${prompt}${cmd}` }]);
      return;
    }

    // Add command to history
    setHistory((prev) => [...prev, cmd]);
    setHistoryIndex(-1);

    // Add input line
    setLines((prev) => [...prev, { type: 'input', content: `${prompt}${cmd}` }]);

    try {
      // Use custom handler if provided, otherwise use default
      const handler = onCommand || defaultCommandHandler;
      const output = await handler(cmd);

      if (output) {
        const outputLines = output.split('\n');
        setLines((prev) => [
          ...prev,
          ...outputLines.map((line) => ({ type: 'output' as const, content: line })),
        ]);
      }
    } catch (error) {
      setLines((prev) => [
        ...prev,
        { type: 'error', content: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` },
      ]);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommand(input);
      setInput('');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = historyIndex < history.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'c' && e.ctrlKey) {
      e.preventDefault();
      setLines((prev) => [...prev, { type: 'input', content: `${prompt}${input}^C` }]);
      setInput('');
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLines([]);
    }
  };

  return (
    <div className="terminal-wrapper">
      <div
        ref={terminalRef}
        onClick={handleTerminalClick}
        className={`terminal-container terminal-glow ${className}`}
      >
        <div className="terminal-content">
          {lines.map((line, index) => (
            <div
              key={index}
              className={`terminal-line ${
                line.type === 'error'
                  ? 'terminal-line--error'
                  : line.type === 'input'
                  ? 'terminal-line--input'
                  : 'terminal-line--output'
              }`}
            >
              {line.content}
            </div>
          ))}
          
          <div className="terminal-input-line">
            <span className="terminal-prompt">{prompt}</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="terminal-input"
              autoFocus
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>
      </div>
    </div>
  );
}