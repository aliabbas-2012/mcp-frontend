'use client';

import React from 'react';
import { X, CheckCircle2, Code2, Cpu, Sparkles } from 'lucide-react';

interface HowItWorksModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowItWorksModal: React.FC<HowItWorksModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-purple-400" />
            <h3 className="text-lg font-bold text-white">How MCP Integrates into Any Tech Stack</h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3 Simple Steps */}
        <div className="mt-5 space-y-6 text-xs sm:text-sm">
          {/* Step 1 */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-xs text-white">1</span>
              <h4>You keep your existing code & database as-is</h4>
            </div>
            <p className="mt-2 text-slate-400 leading-relaxed">
              No need to rewrite your backend! You just use your existing database functions (e.g. SQLite, PostgreSQL, MongoDB, Prisma, REST APIs).
            </p>
            <pre className="mt-2 rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-purple-300">
{`// Your existing database function
export function createTask({ title, status }) {
  return db.insert('tasks').values({ title, status });
}`}
            </pre>
          </div>

          {/* Step 2 */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-xs text-white">2</span>
              <h4>Expose functions as MCP Tools (Only ~5 lines of code)</h4>
            </div>
            <p className="mt-2 text-slate-400 leading-relaxed">
              Use the official <code className="text-purple-300">@modelcontextprotocol/sdk</code> to register your tools with a name, description, and parameter types:
            </p>
            <pre className="mt-2 rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-emerald-400">
{`server.tool('create_task', 'Create a new task', {
  title: z.string(),
  status: z.enum(['todo', 'in_progress', 'done'])
}, async ({ title, status }) => {
  const task = createTask({ title, status });
  return { content: [{ type: 'text', text: JSON.stringify(task) }] };
});`}
            </pre>
          </div>

          {/* Step 3 */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
            <div className="flex items-center gap-2 font-bold text-white">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-xs text-white">3</span>
              <h4>Connect Claude Desktop / Cursor / Any AI</h4>
            </div>
            <p className="mt-2 text-slate-400 leading-relaxed">
              Add your MCP server command to Claude Desktop or Cursor configuration:
            </p>
            <pre className="mt-2 rounded-lg bg-slate-900 p-3 font-mono text-[11px] text-amber-300">
{`// in claude_desktop_config.json
{
  "mcpServers": {
    "kanban": {
      "command": "npx",
      "args": ["tsx", "/path/to/src/mcp/index.ts"]
    }
  }
}`}
            </pre>
            <p className="mt-2 text-slate-300">
              🎉 <strong>That's it!</strong> Now Claude, Cursor, or any AI can read, create, update, and delete tasks automatically!
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex justify-end border-t border-slate-800 pt-4">
          <button
            onClick={onClose}
            className="rounded-xl bg-purple-600 px-5 py-2 text-xs font-bold text-white hover:bg-purple-500 transition"
          >
            Got it, Let's Try!
          </button>
        </div>
      </div>
    </div>
  );
};
