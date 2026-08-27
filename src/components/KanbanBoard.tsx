'use client';

import React, { useState } from 'react';
import { Column as ColumnType, Task, TaskPriority, TaskStatus } from '@/lib/types';
import { Column } from './Column';
import { Search, Filter, X } from 'lucide-react';

interface KanbanBoardProps {
  tasks: Task[];
  onOpenNewTask: (status?: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onMoveTask: (id: string, newStatus: TaskStatus) => void;
}

const columns: ColumnType[] = [
  { id: 'todo', title: 'To Do', description: 'Upcoming tasks' },
  { id: 'in_progress', title: 'In Progress', description: 'Actively in development' },
  { id: 'in_review', title: 'In Review', description: 'Review & QA' },
  { id: 'done', title: 'Done', description: 'Completed' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onOpenNewTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<TaskPriority | 'ALL'>('ALL');

  const filteredTasks = tasks.filter((task) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description.toLowerCase().includes(q);
      const matchId = task.id.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchId) return false;
    }

    if (selectedPriority !== 'ALL' && task.priority !== selectedPriority) {
      return false;
    }

    return true;
  });

  const handleDropTask = (taskId: string, targetStatus: TaskStatus) => {
    const task = tasks.find((t) => t.id === taskId);
    if (task && task.status !== targetStatus) {
      onMoveTask(taskId, targetStatus);
    }
  };

  const hasActiveFilters = searchQuery.trim() !== '' || selectedPriority !== 'ALL';

  return (
    <div className="flex flex-col gap-4">
      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3 backdrop-blur-md">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter tasks..."
              className="w-full rounded-xl border border-slate-700/80 bg-slate-950 py-1.5 pl-8 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-purple-500 focus:outline-none"
            />
          </div>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value as any)}
            className="rounded-xl border border-slate-700/80 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-300 focus:border-purple-500 focus:outline-none"
          >
            <option value="ALL">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          {hasActiveFilters && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedPriority('ALL');
              }}
              className="flex items-center gap-1 rounded-lg bg-slate-800 px-2 py-1 text-xs text-slate-400 hover:text-white"
            >
              <X className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>

        <div className="text-xs text-slate-400">
          <span className="font-bold text-slate-200">{filteredTasks.length}</span> tasks
        </div>
      </div>

      {/* Kanban Grid Columns */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {columns.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col.id);
          return (
            <Column
              key={col.id}
              column={col}
              tasks={colTasks}
              onOpenNewTask={onOpenNewTask}
              onEditTask={onEditTask}
              onDeleteTask={onDeleteTask}
              onMoveTask={onMoveTask}
              onDropTask={handleDropTask}
            />
          );
        })}
      </div>
    </div>
  );
};
