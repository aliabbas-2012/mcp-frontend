'use client';

import React from 'react';
import { BoardStats } from '@/lib/types';
import {
  Flame,
  AlertTriangle,
  Users,
  Target,
  BarChart3,
} from 'lucide-react';

interface SprintDashboardProps {
  stats: BoardStats | null;
}

export const SprintDashboard: React.FC<SprintDashboardProps> = ({ stats }) => {
  if (!stats) return null;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {/* 1. Sprint Velocity & Progress Meter */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-4 w-4 text-purple-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Sprint Velocity & Progress
            </h3>
          </div>
          <span className="rounded-full bg-purple-500/10 border border-purple-500/30 px-2 py-0.5 text-xs font-bold text-purple-300">
            {stats.progress_percentage}% Done
          </span>
        </div>

        <div className="my-3">
          <div className="flex items-baseline justify-between text-xs text-slate-400">
            <span>
              <strong className="text-lg font-bold text-white">{stats.completed_points}</strong> / {stats.total_points} Story Points
            </span>
            <span>
              {stats.by_status.done} of {stats.total_tasks} Tasks
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-950 p-0.5 border border-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 via-indigo-500 to-emerald-400 transition-all duration-500 shadow-sm shadow-purple-500/50"
              style={{ width: `${Math.max(4, stats.progress_percentage)}%` }}
            />
          </div>
        </div>

        {/* Status Pills */}
        <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[10px]">
          <div className="rounded-lg bg-slate-950/60 p-1.5 border border-slate-800">
            <p className="text-slate-400">To Do</p>
            <p className="font-bold text-slate-200">{stats.by_status.todo}</p>
          </div>
          <div className="rounded-lg bg-amber-500/10 p-1.5 border border-amber-500/20">
            <p className="text-amber-400">In Dev</p>
            <p className="font-bold text-amber-300">{stats.by_status.in_progress}</p>
          </div>
          <div className="rounded-lg bg-indigo-500/10 p-1.5 border border-indigo-500/20">
            <p className="text-indigo-400">Review</p>
            <p className="font-bold text-indigo-300">{stats.by_status.in_review}</p>
          </div>
          <div className="rounded-lg bg-emerald-500/10 p-1.5 border border-emerald-500/20">
            <p className="text-emerald-400">Done</p>
            <p className="font-bold text-emerald-300">{stats.by_status.done}</p>
          </div>
        </div>
      </div>

      {/* 2. Team Workload Allocation */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-indigo-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Team Workload & Capacity
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            {stats.workload.length} Assignees
          </span>
        </div>

        <div className="my-2 space-y-2.5 max-h-[130px] overflow-y-auto pr-1">
          {stats.workload.length === 0 ? (
            <p className="text-xs text-slate-500">No assignees allocated</p>
          ) : (
            stats.workload.map((w) => {
              const maxPoints = Math.max(...stats.workload.map((x) => x.total_points), 1);
              const percentage = Math.round((w.total_points / maxPoints) * 100);
              return (
                <div key={w.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200 truncate max-w-[130px]">
                      {w.name}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {w.task_count} tasks • <strong className="text-slate-200">{w.total_points} pts</strong>
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-500 transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="text-[10px] text-slate-500">
          Workload computed dynamically across active story points.
        </p>
      </div>

      {/* 3. Sprint Risks & AI Health Alerts */}
      <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-4 sm:p-5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-emerald-400" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Sprint Risk & Telemetry
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            LIVE
          </span>
        </div>

        <div className="my-2 grid grid-cols-2 gap-2.5">
          {/* Urgent Alert */}
          <div
            className={`rounded-xl border p-3 ${
              stats.urgent_tasks_count > 0
                ? 'border-rose-500/30 bg-rose-950/20 text-rose-300'
                : 'border-slate-800 bg-slate-950/40 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Flame className="h-4 w-4 text-rose-400" />
              <span className="text-xs font-semibold">Urgent Blockers</span>
            </div>
            <p className="mt-1 text-xl font-bold text-white">{stats.urgent_tasks_count}</p>
            <p className="text-[10px] text-slate-400">Requiring fast-track</p>
          </div>

          {/* Overdue Alert */}
          <div
            className={`rounded-xl border p-3 ${
              stats.overdue_tasks_count > 0
                ? 'border-amber-500/30 bg-amber-950/20 text-amber-300'
                : 'border-slate-800 bg-slate-950/40 text-slate-400'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-semibold">Overdue Tasks</span>
            </div>
            <p className="mt-1 text-xl font-bold text-white">{stats.overdue_tasks_count}</p>
            <p className="text-[10px] text-slate-400">Past target due date</p>
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80 pt-2">
          <span>Priority Distribution:</span>
          <span className="font-mono text-slate-300">
            {stats.by_priority.urgent}U / {stats.by_priority.high}H / {stats.by_priority.medium}M / {stats.by_priority.low}L
          </span>
        </div>
      </div>
    </div>
  );
};
