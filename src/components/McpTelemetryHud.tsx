'use client';

import React, { useState } from 'react';
import {
  Terminal,
  X,
  Shield,
  Copy,
  Check,
  Activity,
  Cpu,
  Layers,
} from 'lucide-react';
import { PermissionLevel } from '@/lib/types';

interface McpTelemetryHudProps {
  isOpen: boolean;
  onClose: () => void;
  currentPermission: PermissionLevel;
  onPermissionChange: (level: PermissionLevel) => void;
}

export const McpTelemetryHud: React.FC<McpTelemetryHudProps> = ({
  isOpen,
  onClose,
  currentPermission,
  onPermissionChange,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const sampleJsonRpc = {
    jsonrpc: '2.0',
    method: 'tools/call',
    params: {
      name: 'create_task',
      arguments: {
        title: 'Implement OAuth 2.0 PKCE Flow',
        priority: 'urgent',
        assignee: 'Alice Chen',
        points: 8,
        tags: ['auth', 'security'],
      },
    },
    id: 'mcp-req-' + Date.now().toString(36),
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(JSON.stringify(sampleJsonRpc, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col border-l border-purple-500/30 bg-slate-950/95 shadow-2xl backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/80 p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-purple-600/30 text-purple-300 border border-purple-500/30">
            <Terminal className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Live MCP Protocol Telemetry HUD</h3>
            <p className="text-[11px] text-purple-300/70">
              JSON-RPC 2.0 Spec, Transport & RBAC Monitor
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

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* 1. Live Permission Tier Switcher */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-purple-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                Active MCP Permission Level (RBAC)
              </h4>
            </div>
            <span className="text-[11px] font-mono text-purple-300">
              [{currentPermission}]
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-400 leading-relaxed">
            Switch permission tiers to test runtime security guardrails against unauthorized mutations or deletions:
          </p>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {(['ADMIN', 'RESTRICTED', 'READ_ONLY'] as PermissionLevel[]).map((level) => {
              const isActive = currentPermission === level;
              return (
                <button
                  key={level}
                  onClick={() => onPermissionChange(level)}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    isActive
                      ? level === 'ADMIN'
                        ? 'border-emerald-500 bg-emerald-950/40 text-emerald-300 shadow-sm shadow-emerald-500/20'
                        : level === 'RESTRICTED'
                        ? 'border-blue-500 bg-blue-950/40 text-blue-300 shadow-sm shadow-blue-500/20'
                        : 'border-amber-500 bg-amber-950/40 text-amber-300 shadow-sm shadow-amber-500/20'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <p className="text-xs font-bold">{level}</p>
                  <p className="mt-0.5 text-[9px] text-slate-400">
                    {level === 'ADMIN'
                      ? 'Full CRUD'
                      : level === 'RESTRICTED'
                      ? 'No Deletions'
                      : 'Read Only'}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Registered MCP Protocol Capabilities */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center gap-2">
            <Cpu className="h-4 w-4 text-indigo-400" />
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
              Registered Protocol Capabilities
            </h4>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-slate-950 p-2 border border-slate-800">
              <p className="text-[10px] text-slate-400">Tools</p>
              <p className="text-base font-bold text-purple-300">9 Active</p>
            </div>
            <div className="rounded-lg bg-slate-950 p-2 border border-slate-800">
              <p className="text-[10px] text-slate-400">Resources</p>
              <p className="text-base font-bold text-indigo-300">3 URIs</p>
            </div>
            <div className="rounded-lg bg-slate-950 p-2 border border-slate-800">
              <p className="text-[10px] text-slate-400">Prompts</p>
              <p className="text-base font-bold text-emerald-300">3 Templates</p>
            </div>
          </div>
        </div>

        {/* 3. Real-Time Protocol JSON-RPC Frame Preview */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                JSON-RPC 2.0 Protocol Sample Frame
              </h4>
            </div>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1 rounded bg-slate-800 px-2 py-1 text-[10px] text-slate-300 hover:text-white"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="mt-3 max-h-56 overflow-y-auto rounded-lg bg-slate-950 p-3 text-[11px] font-mono text-emerald-400 leading-relaxed border border-slate-800">
            {JSON.stringify(sampleJsonRpc, null, 2)}
          </pre>
        </div>

        {/* 4. Transport Info */}
        <div className="rounded-xl border border-slate-800 bg-slate-900/40 p-3 text-xs text-slate-400">
          <span className="font-semibold text-purple-300">Transport:</span> Stdio (Standard I/O) / HTTP JSON-RPC • <span className="font-semibold text-purple-300">Database:</span> SQLite (WAL Mode) • <span className="font-semibold text-purple-300">Spec:</span> Model Context Protocol 2024-11-05
        </div>
      </div>
    </div>
  );
};
