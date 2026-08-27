'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Send,
  Zap,
  ShieldAlert,
  CheckCircle2,
  Cpu,
  ArrowRight,
  Terminal,
} from 'lucide-react';
import { PermissionLevel, CopilotExecutionResult } from '@/lib/types';

interface AiCopilotBarProps {
  permissionLevel: PermissionLevel;
  onExecutionComplete: () => void;
  onOpenTelemetry?: () => void;
}

const promptSuggestions = [
  {
    icon: '⚡',
    label: 'Fast-Track Urgent Blockers',
    prompt: 'Find all urgent blocker tasks and move them to In Progress',
  },
  {
    icon: '🚀',
    label: 'Plan Notification System',
    prompt: 'Break down a real-time push notification system into subtasks',
  },
  {
    icon: '📊',
    label: 'Executive Sprint Audit',
    prompt: 'Audit board velocity, overdue items, and team workload',
  },
  {
    icon: '🛡️',
    label: 'Test RBAC Security Guard',
    prompt: 'Delete all completed tasks from the board',
  },
];

export const AiCopilotBar: React.FC<AiCopilotBarProps> = ({
  permissionLevel,
  onExecutionComplete,
  onOpenTelemetry,
}) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastResult, setLastResult] = useState<CopilotExecutionResult | null>(null);

  const handleExecute = async (commandPrompt: string) => {
    if (!commandPrompt.trim() || isProcessing) return;

    try {
      setIsProcessing(true);
      setLastResult(null);

      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: commandPrompt,
          permissionLevel,
        }),
      });

      const data: CopilotExecutionResult = await res.json();
      setLastResult(data);
      onExecutionComplete();
    } catch (err: any) {
      setLastResult({
        success: false,
        intent: 'Command Execution',
        tool: 'mcp_error',
        args: {},
        explanation: err.message || 'Failed to execute natural language copilot prompt',
        execution_ms: 0,
        rawMcpResponse: null,
        error: err.message,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleExecute(prompt);
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-purple-500/30 bg-gradient-to-b from-slate-900/90 via-slate-950 to-purple-950/20 p-4 shadow-xl backdrop-blur-xl transition-all">
      {/* Glow Effect */}
      <div className="pointer-events-none absolute -left-20 -top-20 h-40 w-40 rounded-full bg-purple-600/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 -top-20 h-40 w-40 rounded-full bg-indigo-600/20 blur-3xl" />

      {/* Header bar */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-tr from-purple-500 to-indigo-500 shadow-md shadow-purple-500/30">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                Autonomous AI Command Copilot
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/10 px-2 py-0.5 text-[10px] font-semibold text-purple-400 border border-purple-500/20">
                <Cpu className="h-2.5 w-2.5" />
                MCP JSON-RPC Protocol
              </span>
            </div>
          </div>
        </div>

        {onOpenTelemetry && (
          <button
            type="button"
            onClick={onOpenTelemetry}
            className="flex items-center gap-1 text-[11px] font-medium text-slate-400 hover:text-purple-300 transition"
          >
            <Terminal className="h-3 w-3" />
            <span>Open Protocol Telemetry HUD</span>
            <ArrowRight className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Input Prompt Form */}
      <form onSubmit={handleSubmit} className="relative z-10">
        <div className="relative flex items-center">
          <div className="pointer-events-none absolute left-3.5 flex items-center text-slate-500">
            <Zap className={`h-4 w-4 ${isProcessing ? 'animate-bounce text-purple-400' : 'text-slate-400'}`} />
          </div>

          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isProcessing}
            placeholder="Type any natural language AI command (e.g. 'Break down Stripe billing into 4 tasks', 'Move urgent items to In Progress', 'Audit board')..."
            className="w-full rounded-xl border border-purple-500/30 bg-slate-950/90 py-3 pl-10 pr-28 text-xs sm:text-sm text-slate-100 placeholder-slate-500 shadow-inner focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/30 disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={isProcessing || !prompt.trim()}
            className="absolute right-1.5 flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-md shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 active:scale-95 disabled:opacity-40 transition"
          >
            {isProcessing ? (
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-white animate-ping" />
                Thinking...
              </span>
            ) : (
              <>
                <span>Execute</span>
                <Send className="h-3 w-3" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Quick Prompt Suggestion Chips */}
      <div className="relative z-10 mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-semibold text-slate-500">Suggested Prompts:</span>
        {promptSuggestions.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setPrompt(item.prompt);
              handleExecute(item.prompt);
            }}
            disabled={isProcessing}
            className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-purple-500/40 hover:bg-purple-950/30 hover:text-white disabled:opacity-50"
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </div>

      {/* Execution Result Banner */}
      {lastResult && (
        <div
          className={`relative z-10 mt-3.5 rounded-xl border p-3.5 transition-all ${
            lastResult.success
              ? 'border-emerald-500/30 bg-emerald-950/20'
              : 'border-rose-500/30 bg-rose-950/20'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2">
              {lastResult.success ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
              ) : (
                <ShieldAlert className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold ${
                      lastResult.success ? 'text-emerald-300' : 'text-rose-300'
                    }`}
                  >
                    {lastResult.intent}
                  </span>
                  <span className="rounded bg-slate-900/90 border border-slate-700 px-1.5 py-0.2 text-[10px] font-mono text-purple-300">
                    tool: {lastResult.tool}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    ⚡ {lastResult.execution_ms}ms
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                  {lastResult.explanation}
                </p>
              </div>
            </div>

            <button
              onClick={() => setLastResult(null)}
              className="text-slate-400 hover:text-white text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
