'use client';

import React, { useState } from 'react';
import {
  LayoutDashboard,
  Sparkles,
  Plus,
  RefreshCw,
  HelpCircle,
  RotateCcw,
  Cpu,
} from 'lucide-react';
import { fetchFromApi } from '@/lib/api-client';

interface NavbarProps {
  onOpenNewTask: () => void;
  onOpenHowItWorks: () => void;
  onOpenConnectLlm: () => void;
  onRefresh: () => void;
  isRefreshing: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenNewTask,
  onOpenHowItWorks,
  onOpenConnectLlm,
  onRefresh,
  isRefreshing,
}) => {
  const [isResetting, setIsResetting] = useState(false);

  const handleResetData = async () => {
    if (!confirm('Reset board with clean demo tasks?')) return;
    try {
      setIsResetting(true);
      await fetchFromApi('reset', { method: 'POST' });
      onRefresh();
    } catch (err) {
      console.error('Failed to reset:', err);
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo & Subtitle */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-600/30">
            <LayoutDashboard className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-white">Kanban Board</h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-purple-300 border border-purple-500/30">
                <Sparkles className="h-2.5 w-2.5 text-purple-400" />
                Laravel + MCP
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Automate any web app with Model Context Protocol</p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Connect Your LLM Button */}
          <button
            onClick={onOpenConnectLlm}
            className="flex items-center gap-1.5 rounded-xl border border-indigo-500/40 bg-indigo-950/30 px-3 py-1.5 text-xs font-semibold text-indigo-300 hover:border-indigo-500 hover:bg-indigo-900/40 transition shadow-sm"
          >
            <Cpu className="h-3.5 w-3.5 text-indigo-400" />
            <span>Connect Your LLM</span>
          </button>

          {/* Reset Demo Data Button */}
          <button
            onClick={handleResetData}
            disabled={isResetting}
            className="hidden sm:flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-400 hover:border-slate-700 hover:text-slate-200 transition"
            title="Reset Board with 6 fresh demo tasks"
          >
            <RotateCcw className={`h-3 w-3 ${isResetting ? 'animate-spin text-purple-400' : ''}`} />
            <span>Reset Demo</span>
          </button>

          {/* How It Works Button */}
          <button
            onClick={onOpenHowItWorks}
            className="hidden md:flex items-center gap-1.5 rounded-xl border border-purple-500/40 bg-purple-950/30 px-3 py-1.5 text-xs font-semibold text-purple-300 hover:border-purple-500 hover:bg-purple-900/40 transition"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>How to Integrate</span>
          </button>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="flex items-center justify-center rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
            title="Refresh Board"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-purple-400' : ''}`} />
          </button>

          {/* New Task Button */}
          <button
            onClick={onOpenNewTask}
            className="flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm shadow-purple-600/30 hover:bg-purple-500 active:scale-95 transition"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Task</span>
          </button>
        </div>
      </div>
    </header>
  );
};
