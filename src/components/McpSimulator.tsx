'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Play,
  Terminal,
  Shield,
  Layers,
  Flame,
  CheckCircle2,
  Cpu,
  ChevronDown,
  RefreshCw,
} from 'lucide-react';
import { PermissionLevel } from '@/lib/types';

interface McpSimulatorProps {
  isOpen: boolean;
  onClose: () => void;
  onRefreshBoard: () => void;
}

interface ToolPreset {
  name: string;
  description: string;
  defaultArgs: any;
}

const toolPresets: Record<string, ToolPreset> = {
  list_tasks: {
    name: 'list_tasks',
    description: 'Query tasks by status, priority, or search term',
    defaultArgs: { status: 'in_progress', priority: 'urgent' },
  },
  get_task: {
    name: 'get_task',
    description: 'Fetch complete task details by ID',
    defaultArgs: { id: 'task-102' },
  },
  create_task: {
    name: 'create_task',
    description: 'AI creates a new Kanban card',
    defaultArgs: {
      title: 'Automate Redis Cache Warmup',
      description: 'Implement cron job to preheat cache on deployment to reduce p99 latency.',
      status: 'todo',
      priority: 'high',
      assignee: 'Backend AI Agent',
      tags: ['redis', 'performance', 'cache'],
      due_date: '2026-09-10',
    },
  },
  update_task: {
    name: 'update_task',
    description: 'AI updates title, priority, assignee, or tags',
    defaultArgs: {
      id: 'task-105',
      priority: 'urgent',
      assignee: 'Performance Specialist',
      tags: ['database', 'sqlite', 'indexing', 'p0'],
    },
  },
  move_task_status: {
    name: 'move_task_status',
    description: 'AI transitions task between columns',
    defaultArgs: { id: 'task-105', status: 'in_progress' },
  },
  delete_task: {
    name: 'delete_task',
    description: 'AI deletes a task (Requires ADMIN permission)',
    defaultArgs: { id: 'task-106' },
  },
  bulk_create_tasks: {
    name: 'bulk_create_tasks',
    description: 'AI plans and inserts multiple subtasks in one call',
    defaultArgs: {
      tasks: [
        {
          title: 'Design Stripe Checkout Flow UI',
          description: 'Build responsive modal with payment element',
          status: 'todo',
          priority: 'high',
          assignee: 'Frontend Team',
          tags: ['billing', 'stripe', 'ui'],
        },
        {
          title: 'Implement Webhook Idempotency Store',
          description: 'Track processed event IDs in database table',
          status: 'todo',
          priority: 'urgent',
          assignee: 'Backend Team',
          tags: ['billing', 'stripe', 'backend'],
        },
        {
          title: 'E2E Testing of Subscription Lifecycle',
          description: 'Verify upgrade, downgrade, and cancellation webhooks',
          status: 'todo',
          priority: 'medium',
          assignee: 'QA Team',
          tags: ['billing', 'tests'],
        },
      ],
    },
  },
  get_board_summary: {
    name: 'get_board_summary',
    description: 'AI aggregates statistics & health metrics',
    defaultArgs: {},
  },
  get_audit_log: {
    name: 'get_audit_log',
    description: 'AI inspects recent actions and audit trail',
    defaultArgs: { limit: 10 },
  },
};

export const McpSimulator: React.FC<McpSimulatorProps> = ({
  isOpen,
  onClose,
  onRefreshBoard,
}) => {
  const [selectedTool, setSelectedTool] = useState<string>('bulk_create_tasks');
  const [argsJson, setArgsJson] = useState<string>(
    JSON.stringify(toolPresets['bulk_create_tasks'].defaultArgs, null, 2)
  );
  const [permissionLevel, setPermissionLevel] = useState<PermissionLevel>('ADMIN');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'quick_demos' | 'tool_lab'>('quick_demos');

  if (!isOpen) return null;

  const handleToolChange = (toolName: string) => {
    setSelectedTool(toolName);
    const preset = toolPresets[toolName];
    if (preset) {
      setArgsJson(JSON.stringify(preset.defaultArgs, null, 2));
    }
    setExecutionResult(null);
  };

  const handleExecute = async (tool: string, args: any, simPermission: PermissionLevel) => {
    try {
      setIsExecuting(true);
      setExecutionResult(null);

      const res = await fetch('/api/mcp-simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool,
          args,
          permissionLevel: simPermission,
        }),
      });

      const data = await res.json();
      setExecutionResult(data);
      onRefreshBoard();
    } catch (err: any) {
      setExecutionResult({
        success: false,
        error: err.message || 'Execution error',
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleExecuteFromLab = () => {
    try {
      const parsedArgs = argsJson.trim() ? JSON.parse(argsJson) : {};
      handleExecute(selectedTool, parsedArgs, permissionLevel);
    } catch (err: any) {
      alert('Invalid JSON in arguments: ' + err.message);
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-purple-500/30 bg-slate-950 shadow-2xl shadow-purple-500/20 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-purple-500/20 bg-gradient-to-r from-purple-950/40 via-slate-900 to-indigo-950/40 p-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white">AI Model Context Protocol (MCP) Simulator</h3>
            </div>
            <p className="text-xs text-purple-300/70">
              Simulate AI tool calls, permissions, and autonomous board changes
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800 bg-slate-900/60 p-2">
        <button
          onClick={() => setActiveTab('quick_demos')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
            activeTab === 'quick_demos'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Layers className="h-4 w-4" />
          1-Click Live AI Scenarios
        </button>
        <button
          onClick={() => setActiveTab('tool_lab')}
          className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2 text-xs font-bold transition ${
            activeTab === 'tool_lab'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Terminal className="h-4 w-4" />
          MCP Tool & RBAC Laboratory
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeTab === 'quick_demos' && (
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs text-slate-300">
              💡 <span className="font-semibold text-purple-300">How this works:</span> Clicking any scenario below dispatches a simulated Model Context Protocol JSON-RPC tool invocation to the backend. The SQLite database updates and triggers a live refresh on your board instantly!
            </div>

            {/* Scenario 1: Feature Planning */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-purple-500/50 hover:bg-purple-950/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-purple-500/20 text-purple-300 text-xs font-bold">1</span>
                    <h4 className="text-sm font-bold text-white">🚀 AI Feature Breakdown: Stripe Billing System</h4>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    AI decomposes a high-level requirement into 3 structured subtasks and creates them via <code className="font-mono text-purple-300">bulk_create_tasks</code>.
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleExecute('bulk_create_tasks', toolPresets['bulk_create_tasks'].defaultArgs, 'ADMIN')
                  }
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 rounded-lg bg-purple-600 px-3 py-2 text-xs font-semibold text-white shadow-md hover:bg-purple-500 disabled:opacity-50 transition shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run AI Action
                </button>
              </div>
            </div>

            {/* Scenario 2: Auto-Triage Urgent Blockers */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-amber-500/50 hover:bg-amber-950/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/20 text-amber-300 text-xs font-bold">2</span>
                    <h4 className="text-sm font-bold text-white">⚡ AI Fast-Track: Move Urgent Task to In Progress</h4>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    AI identifies high-priority/urgent tasks and executes <code className="font-mono text-amber-300">move_task_status</code> to start execution immediately.
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleExecute('move_task_status', { id: 'task-102', status: 'in_progress' }, 'ADMIN')
                  }
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white shadow-md hover:bg-amber-500 disabled:opacity-50 transition shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run AI Action
                </button>
              </div>
            </div>

            {/* Scenario 3: Reprioritize Task */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4 transition hover:border-blue-500/50 hover:bg-blue-950/10">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-blue-500/20 text-blue-300 text-xs font-bold">3</span>
                    <h4 className="text-sm font-bold text-white">🏷️ AI Triage: Reprioritize Database Optimization</h4>
                  </div>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                    AI updates task <code className="font-mono text-blue-300">task-105</code> to <code className="text-rose-400">urgent</code> priority and tags it with <code className="font-mono text-blue-300">['p0', 'indexing']</code> via <code className="font-mono text-blue-300">update_task</code>.
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleExecute('update_task', toolPresets['update_task'].defaultArgs, 'ADMIN')
                  }
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white shadow-md hover:bg-blue-500 disabled:opacity-50 transition shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run AI Action
                </button>
              </div>
            </div>

            {/* Scenario 4: Permission Enforcement Test */}
            <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-rose-400" />
                    <h4 className="text-sm font-bold text-rose-200">🛡️ Test RBAC: Reject Deletion in RESTRICTED Mode</h4>
                  </div>
                  <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                    Demonstrate security guardrails: An AI client in <code className="font-mono text-rose-300">RESTRICTED</code> mode attempts <code className="font-mono text-rose-300">delete_task</code> and receives a strict protocol permission rejection.
                  </p>
                </div>
                <button
                  onClick={() =>
                    handleExecute('delete_task', { id: 'task-101' }, 'RESTRICTED')
                  }
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white shadow-md hover:bg-rose-500 disabled:opacity-50 transition shrink-0"
                >
                  <Play className="h-3.5 w-3.5" />
                  Test Rejection
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'tool_lab' && (
          <div className="space-y-4">
            {/* Tool Selection & Permissions Bar */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Select MCP Tool (9 Available)
                </label>
                <select
                  value={selectedTool}
                  onChange={(e) => handleToolChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-100 focus:border-purple-500 focus:outline-none"
                >
                  {Object.keys(toolPresets).map((toolName) => (
                    <option key={toolName} value={toolName}>
                      {toolName} — {toolPresets[toolName].description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300">
                  Simulated Permission Level
                </label>
                <select
                  value={permissionLevel}
                  onChange={(e) => setPermissionLevel(e.target.value as PermissionLevel)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-purple-300 focus:border-purple-500 focus:outline-none"
                >
                  <option value="ADMIN">ADMIN (Full CRUD + Delete)</option>
                  <option value="RESTRICTED">RESTRICTED (Create + Update only)</option>
                  <option value="READ_ONLY">READ_ONLY (Read & Analytics only)</option>
                </select>
              </div>
            </div>

            {/* Arguments Editor */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-semibold text-slate-300">
                  JSON Tool Arguments (<code className="font-mono text-purple-300">args</code>)
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const preset = toolPresets[selectedTool];
                    if (preset) setArgsJson(JSON.stringify(preset.defaultArgs, null, 2));
                  }}
                  className="text-[11px] text-purple-400 hover:underline"
                >
                  Reset to default template
                </button>
              </div>
              <textarea
                rows={6}
                value={argsJson}
                onChange={(e) => setArgsJson(e.target.value)}
                className="mt-1 w-full font-mono rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-emerald-400 focus:border-purple-500 focus:outline-none"
              />
            </div>

            {/* Execute Button */}
            <button
              onClick={handleExecuteFromLab}
              disabled={isExecuting}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 py-2.5 text-xs font-bold text-white shadow-lg shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 transition"
            >
              {isExecuting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Executing MCP JSON-RPC Request...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  Dispatch MCP Tool Call ({selectedTool})
                </>
              )}
            </button>
          </div>
        )}

        {/* Live MCP JSON-RPC Output Display */}
        {executionResult && (
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/90 p-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <div className="flex items-center gap-2">
                <Terminal className="h-4 w-4 text-purple-400" />
                <span className="text-xs font-bold text-slate-200">
                  Protocol Response (JSON-RPC 2.0)
                </span>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  executionResult.success
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                }`}
              >
                {executionResult.success ? 'HTTP 200 / MCP SUCCESS' : 'MCP ERROR / DENIED'}
              </span>
            </div>

            <pre className="mt-3 max-h-64 overflow-y-auto rounded-lg bg-slate-950 p-3 text-[11px] font-mono text-purple-200 leading-relaxed">
              {JSON.stringify(executionResult.rawMcpResponse || executionResult, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
