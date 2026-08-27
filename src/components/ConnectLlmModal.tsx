import React, { useState } from 'react';
import { X, Copy, Check, Cpu } from 'lucide-react';

interface ConnectLlmModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ConnectLlmModal: React.FC<ConnectLlmModalProps> = ({ isOpen, onClose }) => {
  const [copiedTab, setCopiedTab] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'claude' | 'cursor' | 'chatgpt'>('claude');

  if (!isOpen) return null;

  // Resolve API URL from Vite ENV or window location
  const envApiUrl =
    (import.meta as any).env?.VITE_KANBAN_API_URL ||
    (import.meta as any).env?.NEXT_PUBLIC_KANBAN_API_URL;

  const apiBaseUrl =
    envApiUrl ||
    (typeof window !== 'undefined'
      ? (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
          ? 'http://127.0.0.1:8000/api'
          : `${window.location.origin}/api`)
      : 'http://127.0.0.1:8000/api');

  const claudeConfig = JSON.stringify(
    {
      mcpServers: {
        'kanban-app': {
          command: 'npx',
          args: ['-y', 'tsx', 'mcp-server/index.ts'],
          env: {
            KANBAN_API_URL: apiBaseUrl,
            MCP_PERMISSION_LEVEL: 'ADMIN',
          },
        },
      },
    },
    null,
    2
  );

  const cursorConfig = `Type: command
Command: npx tsx mcp-server/index.ts
Environment: KANBAN_API_URL=${apiBaseUrl}`;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedTab(id);
    setTimeout(() => setCopiedTab(null), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-600 text-white">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Connect Your LLM to this Live Board</h3>
              <p className="text-xs text-slate-400">Use Claude Desktop, Cursor, or ChatGPT to manipulate this board live</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Live Backend Badge configured via ENV */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-950/20 px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-semibold">Configured API URL:</span>
            <span className="font-mono text-emerald-300">{apiBaseUrl}</span>
          </div>
          <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
            MCP Protocol 1.0 Ready
          </span>
        </div>

        {/* Client Selector Tabs */}
        <div className="mt-5 flex gap-2 border-b border-slate-800 pb-2">
          <button
            onClick={() => setActiveTab('claude')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'claude'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            🟣 Claude Desktop
          </button>
          <button
            onClick={() => setActiveTab('cursor')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'cursor'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            ⚡ Cursor AI IDE
          </button>
          <button
            onClick={() => setActiveTab('chatgpt')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
              activeTab === 'chatgpt'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            🟢 ChatGPT / OpenAPI
          </button>
        </div>

        {/* Tab 1: Claude Desktop */}
        {activeTab === 'claude' && (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-slate-300">
              1. Open your Claude Desktop configuration file (<code>~/.config/Claude/claude_desktop_config.json</code>).
            </p>
            <p className="text-xs text-slate-300">
              2. Paste the JSON below and restart Claude Desktop:
            </p>

            <div className="relative rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <button
                onClick={() => copyToClipboard(claudeConfig, 'claude')}
                className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-purple-600/80 px-2.5 py-1 text-xs font-bold text-white hover:bg-purple-500 transition"
              >
                {copiedTab === 'claude' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Config</span>
                  </>
                )}
              </button>
              <pre className="font-mono text-[11px] text-purple-300 overflow-x-auto pr-24">
                {claudeConfig}
              </pre>
            </div>
            <p className="text-[11px] text-slate-400">
              ✨ Claude will show the <strong>hammer icon 🔨</strong> and can directly create, edit, and move cards on this board!
            </p>
          </div>
        )}

        {/* Tab 2: Cursor */}
        {activeTab === 'cursor' && (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-slate-300">
              In Cursor, go to <strong>Settings ➔ Features ➔ MCP Servers ➔ Add New MCP Server</strong>:
            </p>
            <div className="relative rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <button
                onClick={() => copyToClipboard(cursorConfig, 'cursor')}
                className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-indigo-600/80 px-2.5 py-1 text-xs font-bold text-white hover:bg-indigo-500 transition"
              >
                {copiedTab === 'cursor' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Settings</span>
                  </>
                )}
              </button>
              <pre className="font-mono text-[11px] text-indigo-300 overflow-x-auto pr-24 whitespace-pre-wrap">
                {cursorConfig}
              </pre>
            </div>
          </div>
        )}

        {/* Tab 3: ChatGPT */}
        {activeTab === 'chatgpt' && (
          <div className="mt-4 space-y-3">
            <p className="text-xs text-slate-300">
              Use this OpenAPI URL to connect a <strong>Custom GPT Action</strong> on ChatGPT Web:
            </p>
            <div className="relative rounded-xl border border-slate-800 bg-slate-950 p-3.5">
              <button
                onClick={() => copyToClipboard(`${apiBaseUrl}/mcp/tools`, 'chatgpt')}
                className="absolute right-3 top-3 flex items-center gap-1 rounded-lg bg-emerald-600/80 px-2.5 py-1 text-xs font-bold text-white hover:bg-emerald-500 transition"
              >
                {copiedTab === 'chatgpt' ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy URL</span>
                  </>
                )}
              </button>
              <pre className="font-mono text-[11px] text-emerald-300 overflow-x-auto pr-24">
                {`${apiBaseUrl}/mcp/tools`}
              </pre>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-slate-800 pt-4">
          <button
            onClick={onClose}
            className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white hover:bg-purple-500 transition"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
