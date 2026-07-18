import React, { useState, useRef, useEffect } from 'react';
import { Terminal, Send, HelpCircle, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

interface TerminalLine {
  type: 'input' | 'output' | 'error' | 'system' | 'success';
  text: string;
  time: string;
}

interface CommandTerminalProps {
  onExecuteCommand: (command: string, args: string) => void;
  terminalLogs: TerminalLine[];
  onClearLogs: () => void;
}

export default function CommandTerminal({ onExecuteCommand, terminalLogs, onClearLogs }: CommandTerminalProps) {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLogs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const trimmedInput = input.trim();
    setHistory(prev => [trimmedInput, ...prev]);
    setHistoryIndex(-1);

    // Parse command
    let command = trimmedInput;
    let args = '';

    if (trimmedInput.startsWith('/')) {
      const firstSpace = trimmedInput.indexOf(' ');
      if (firstSpace !== -1) {
        command = trimmedInput.substring(0, firstSpace);
        args = trimmedInput.substring(firstSpace + 1);
      }
    }

    onExecuteCommand(command, args);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (historyIndex < history.length - 1) {
        const nextIndex = historyIndex + 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(history[nextIndex]);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  return (
    <div className="flex flex-col h-full rounded-3xl bg-white/20 backdrop-blur-xl border border-white/40 shadow-xl overflow-hidden">
      {/* Terminal Titlebar */}
      <div className="flex items-center justify-between px-5 py-4 bg-white/30 backdrop-blur border-b border-white/20">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-400 shadow-inner"></span>
            <span className="w-3 h-3 rounded-full bg-amber-400 shadow-inner"></span>
            <span className="w-3 h-3 rounded-full bg-emerald-400 shadow-inner"></span>
          </div>
          <span className="text-xs font-mono font-bold text-slate-700 flex items-center gap-1.5 ml-2 uppercase tracking-wider">
            <Terminal size={14} className="text-indigo-600 animate-pulse" /> AI-COUNCIL@OLLAMA:~
          </span>
        </div>
        <div className="flex items-center gap-3">
          <motion.button 
            whileHover={{ scale: 1.1, rotate: 180 }}
            whileTap={{ scale: 0.9 }}
            onClick={onClearLogs} 
            className="p-1.5 rounded-xl bg-white/40 border border-white/50 text-slate-600 hover:text-indigo-600 transition-colors shadow-sm cursor-pointer"
            title="Clear Console"
          >
            <RefreshCw size={13} />
          </motion.button>
        </div>
      </div>

      {/* Terminal Log Output */}
      <div className="flex-1 overflow-y-auto p-5 font-mono text-xs space-y-2.5 bg-slate-950/85 text-slate-100 min-h-[220px] max-h-[350px] scrollbar-thin scrollbar-thumb-white/10">
        {terminalLogs.map((log, i) => {
          let lineClass = "text-slate-300";
          if (log.type === "input") lineClass = "text-indigo-300 font-bold shadow-sm";
          else if (log.type === "error") lineClass = "text-rose-400 font-bold drop-shadow-[0_0_8px_rgba(244,63,94,0.3)]";
          else if (log.type === "success") lineClass = "text-emerald-400 font-bold drop-shadow-[0_0_8px_rgba(16,185,129,0.3)]";
          else if (log.type === "system") lineClass = "text-amber-300 font-medium";

          return (
            <motion.div 
              key={i} 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-1 leading-relaxed"
            >
              <span className="text-slate-500 select-none">[{log.time}]</span>
              {log.type === 'input' && <span className="text-indigo-400 select-none">$</span>}
              <span className={`whitespace-pre-wrap flex-1 ${lineClass}`}>{log.text}</span>
            </motion.div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Command Input Form */}
      <form onSubmit={handleSubmit} className="p-4 bg-white/30 backdrop-blur-md border-t border-white/20 flex items-center gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type directives... (e.g., /plan Build a portfolio web app)"
          className="flex-1 bg-white/70 backdrop-blur-sm border border-white/50 rounded-2xl px-5 py-3 font-mono text-xs text-slate-800 shadow-inner focus:outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500/70 transition-all placeholder-slate-400"
        />
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          type="submit"
          className="p-3 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all shadow-md flex items-center justify-center cursor-pointer"
        >
          <Send size={14} />
        </motion.button>
      </form>

      {/* Helper Legend */}
      <div className="px-5 py-3 bg-white/20 backdrop-blur-sm border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[10px] text-slate-500">
        <span className="flex items-center gap-1 font-mono font-semibold uppercase tracking-wider">
          <HelpCircle size={10} className="text-indigo-500 animate-bounce" /> Directive Dictionary:
        </span>
        <div className="flex flex-wrap gap-1.5">
          <span className="bg-white/40 border border-white/30 px-2 py-0.5 rounded-lg shadow-sm font-mono text-slate-600">/plan &lt;msg&gt;</span>
          <span className="bg-white/40 border border-white/30 px-2 py-0.5 rounded-lg shadow-sm font-mono text-slate-600">/chat &lt;agent&gt;: &lt;msg&gt;</span>
          <span className="bg-white/40 border border-white/30 px-2 py-0.5 rounded-lg shadow-sm font-mono text-slate-600">/all &lt;msg&gt;</span>
          <span className="bg-white/40 border border-white/30 px-2 py-0.5 rounded-lg shadow-sm font-mono text-slate-600">/audit &lt;code&gt;</span>
        </div>
      </div>
    </div>
  );
}
