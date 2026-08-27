'use client';

import React, { useState } from 'react';
import { ActivityLog as ActivityLogType } from '@/lib/types';
import {
  History,
  X,
  Sparkles,
  User,
  PlusCircle,
  Edit3,
  ArrowRightCircle,
  Trash2,
  Layers,
} from 'lucide-react';

interface ActivityLogProps {
  isOpen: boolean;
  onClose: () => void;
  logs: ActivityLogType[];
}

export const ActivityLog: React.FC<ActivityLogProps> = ({
  isOpen,
  onClose,
  logs,
}) => {
  const [filterActor, setFilterActor] = useState<'ALL' | 'AI_MCP' | 'USER'>('ALL');

  if (!isOpen) return null;

  const filteredLogs = logs.filter((log) => {
    if (filterActor === 'ALL') return true;
    return log.actor === filterActor;
  });

  const getActionIcon = (action: ActivityLogType['action']) => {
    switch (action) {
      case 'CREATE':
        return <PlusCircle className="h-4 w-4 text-emerald-400" />;
      case 'UPDATE':
        return <Edit3 className="h-4 w-4 text-blue-400" />;
      case 'MOVE':
        return <ArrowRightCircle className="h-4 w-4 text-amber-400" />;
      case 'DELETE':
        return <Trash2 className="h-4 w-4 text-rose-400" />;
      case 'BULK_CREATE':
        return <Layers className="h-4 w-4 text-purple-400" />;
      default:
        return <History className="h-4 w-4 text-slate-400" />;
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l border-slate-800 bg-slate-900/95 shadow-2xl backdrop-blur-md">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 p-4">
        <div className="flex items-center gap-2">
          <History className="h-5 w-5 text-indigo-400" />
          <h3 className="text-base font-bold text-white">Activity Audit Trail</h3>
        </div>
        <button
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1 border-b border-slate-800 bg-slate-950/60 p-2">
        <button
          onClick={() => setFilterActor('ALL')}
          className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
            filterActor === 'ALL'
              ? 'bg-slate-800 text-white'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          All ({logs.length})
        </button>
        <button
          onClick={() => setFilterActor('AI_MCP')}
          className={`flex-1 flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition ${
            filterActor === 'AI_MCP'
              ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40'
              : 'text-slate-400 hover:text-purple-300'
          }`}
        >
          <Sparkles className="h-3 w-3 text-purple-400" />
          AI MCP ({logs.filter((l) => l.actor === 'AI_MCP').length})
        </button>
        <button
          onClick={() => setFilterActor('USER')}
          className={`flex-1 flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition ${
            filterActor === 'USER'
              ? 'bg-blue-600/30 text-blue-300 border border-blue-500/40'
              : 'text-slate-400 hover:text-blue-300'
          }`}
        >
          <User className="h-3 w-3 text-blue-400" />
          Manual ({logs.filter((l) => l.actor === 'USER').length})
        </button>
      </div>

      {/* Log Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {filteredLogs.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500">
            No activity records matching this filter.
          </div>
        ) : (
          filteredLogs.map((log) => {
            const isAi = log.actor === 'AI_MCP';
            return (
              <div
                key={log.id}
                className={`rounded-xl border p-3.5 transition ${
                  isAi
                    ? 'border-purple-500/30 bg-purple-950/20 shadow-sm shadow-purple-500/5'
                    : 'border-slate-800 bg-slate-950/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {getActionIcon(log.action)}
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isAi
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}
                    >
                      {isAi ? (
                        <>
                          <Sparkles className="h-2.5 w-2.5 text-purple-400" />
                          AI MCP Tool
                        </>
                      ) : (
                        <>
                          <User className="h-2.5 w-2.5 text-blue-400" />
                          Manual Action
                        </>
                      )}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(log.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                      second: '2-digit',
                    })}
                  </span>
                </div>

                <p className="mt-2 text-xs font-medium text-slate-200 leading-relaxed">
                  {log.details}
                </p>

                {log.task_id && (
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Task ID: <span className="font-mono text-slate-400">{log.task_id}</span></span>
                    <span className="text-[10px] font-semibold uppercase text-slate-400">{log.action}</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
