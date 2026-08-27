'use client';

import React, { useState } from 'react';
import { Sparkles, Send, Plus, ArrowRight, Trash2, CheckCircle2, AlertCircle, Edit3 } from 'lucide-react';

interface AiDemoBoxProps {
  onTaskUpdated: () => void;
}

export const AiDemoBox: React.FC<AiDemoBoxProps> = ({ onTaskUpdated }) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    tool?: string;
    isError?: boolean;
  } | null>(null);

  const executeAiCommand = async (command: string) => {
    if (!command.trim() || isProcessing) return;

    try {
      setIsProcessing(true);
      setStatusMessage(null);

      const res = await fetch('/api/copilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: command, permissionLevel: 'ADMIN' }),
      });

      const data = await res.json();

      if (data.success) {
        setStatusMessage({
          text: data.explanation || 'AI executed tool call and updated the database!',
          tool: data.tool,
          isError: false,
        });
      } else {
        setStatusMessage({
          text: data.error || 'Failed to execute command',
          tool: data.tool,
          isError: true,
        });
      }

      onTaskUpdated();
    } catch (err: any) {
      setStatusMessage({
        text: err.message || 'Error executing AI tool',
        isError: true,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeAiCommand(prompt);
  };

  return (
    <div className="rounded-2xl border border-purple-500/30 bg-slate-900/90 p-5 shadow-xl">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-600/30">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">AI Automation via MCP Server</h3>
            <p className="text-xs text-slate-400">
              No manual clicking needed — AI reads, creates, edits, and moves tasks directly
            </p>
          </div>
        </div>
      </div>

      {/* Input box */}
      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isProcessing}
          placeholder="Try: 'Change priority of task-102 to urgent' or 'Assign task-103 to Alex Wong'..."
          className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isProcessing || !prompt.trim()}
          className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-purple-600/30 hover:bg-purple-500 disabled:opacity-40 transition"
        >
          {isProcessing ? (
            <span>Processing...</span>
          ) : (
            <>
              <span>Ask AI</span>
              <Send className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </form>

      {/* 4 Simple 1-Click Demo Buttons (Create, Edit, Move, Delete) */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-medium text-slate-400">1-Click AI Actions:</span>

        {/* 1. Create */}
        <button
          type="button"
          onClick={() => {
            setPrompt('Create task: Setup Redis Cache Cluster');
            executeAiCommand('Create task: Setup Redis Cache Cluster');
          }}
          disabled={isProcessing}
          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-purple-300 hover:border-purple-500 hover:bg-purple-950/30 transition disabled:opacity-50"
        >
          <Plus className="h-3.5 w-3.5 text-purple-400" />
          <span>➕ AI: Create</span>
        </button>

        {/* 2. Edit (New!) */}
        <button
          type="button"
          onClick={() => {
            setPrompt('Change priority of task-102 to urgent and assign to Sarah Connor');
            executeAiCommand('Change priority of task-102 to urgent and assign to Sarah Connor');
          }}
          disabled={isProcessing}
          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-indigo-300 hover:border-indigo-500 hover:bg-indigo-950/30 transition disabled:opacity-50"
        >
          <Edit3 className="h-3.5 w-3.5 text-indigo-400" />
          <span>✏️ AI: Edit Task</span>
        </button>

        {/* 3. Move */}
        <button
          type="button"
          onClick={() => {
            setPrompt('Move urgent tasks to In Progress');
            executeAiCommand('Move urgent tasks to In Progress');
          }}
          disabled={isProcessing}
          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-amber-300 hover:border-amber-500 hover:bg-amber-950/30 transition disabled:opacity-50"
        >
          <ArrowRight className="h-3.5 w-3.5 text-amber-400" />
          <span>⚡ AI: Move</span>
        </button>

        {/* 4. Delete */}
        <button
          type="button"
          onClick={() => {
            setPrompt('Delete all completed tasks');
            executeAiCommand('Delete all completed tasks');
          }}
          disabled={isProcessing}
          className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-rose-300 hover:border-rose-500 hover:bg-rose-950/30 transition disabled:opacity-50"
        >
          <Trash2 className="h-3.5 w-3.5 text-rose-400" />
          <span>🗑️ AI: Delete</span>
        </button>
      </div>

      {/* Result feedback */}
      {statusMessage && (
        <div
          className={`mt-3 flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
            statusMessage.isError
              ? 'border-rose-500/30 bg-rose-950/20 text-rose-300'
              : 'border-emerald-500/30 bg-emerald-950/20 text-emerald-300'
          }`}
        >
          {statusMessage.isError ? (
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
          )}
          <div>
            <span className="font-bold">
              {statusMessage.tool ? `Tool [${statusMessage.tool}]: ` : 'Result: '}
            </span>
            <span className="whitespace-pre-line">{statusMessage.text}</span>
          </div>
        </div>
      )}
    </div>
  );
};
