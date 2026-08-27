'use client';

import React from 'react';
import { BoardStats } from '@/lib/types';
import { CheckCircle2, Clock, Flame, Layers, Activity } from 'lucide-react';

interface StatsHeaderProps {
  stats: BoardStats | null;
}

export const StatsHeader: React.FC<StatsHeaderProps> = ({ stats }) => {
  if (!stats) return null;

  const cards = [
    {
      label: 'Total Tasks',
      value: stats.total_tasks,
      icon: Layers,
      color: 'text-blue-400',
      bg: 'bg-blue-500/10 border-blue-500/20',
    },
    {
      label: 'In Progress',
      value: stats.by_status.in_progress,
      icon: Clock,
      color: 'text-amber-400',
      bg: 'bg-amber-500/10 border-amber-500/20',
    },
    {
      label: 'Urgent Blockers',
      value: stats.urgent_tasks_count,
      icon: Flame,
      color: 'text-rose-400',
      bg: 'bg-rose-500/10 border-rose-500/20',
    },
    {
      label: 'Completed',
      value: stats.by_status.done,
      icon: CheckCircle2,
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/10 border-emerald-500/20',
    },
    {
      label: 'Audit Events',
      value: stats.recent_activity_count,
      icon: Activity,
      color: 'text-purple-400',
      bg: 'bg-purple-500/10 border-purple-500/20',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`flex items-center justify-between rounded-xl border p-3 sm:p-4 ${card.bg} backdrop-blur-sm transition hover:border-slate-600`}
          >
            <div>
              <p className="text-xs font-medium text-slate-400">{card.label}</p>
              <p className="mt-1 text-2xl font-bold tracking-tight text-white">{card.value}</p>
            </div>
            <div className={`rounded-lg p-2.5 ${card.bg}`}>
              <Icon className={`h-5 w-5 ${card.color}`} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
