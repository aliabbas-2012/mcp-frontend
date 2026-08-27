'use client';

import React from 'react';
import { Task, TaskPriority, TaskStatus } from '@/lib/types';
import {
  ChevronRight,
  ChevronLeft,
  Pencil,
  Trash2,
  Calendar,
  User,
} from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onMove: (id: string, newStatus: TaskStatus) => void;
  onDragStart: (e: React.DragEvent, taskId: string) => void;
}

const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'in_review', 'done'];

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onMove,
  onDragStart,
}) => {
  const getPriorityStyle = (priority: TaskPriority) => {
    switch (priority) {
      case 'urgent':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30 border-l-rose-500';
      case 'high':
        return 'bg-orange-500/15 text-orange-300 border-orange-500/30 border-l-orange-500';
      case 'medium':
        return 'bg-blue-500/15 text-blue-300 border-blue-500/30 border-l-blue-500';
      case 'low':
      default:
        return 'bg-slate-500/15 text-slate-300 border-slate-500/30 border-l-slate-500';
    }
  };

  const currentIndex = statusFlow.indexOf(task.status);
  const canMoveLeft = currentIndex > 0;
  const canMoveRight = currentIndex < statusFlow.length - 1;

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task.id)}
      className="group relative flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-4 shadow-sm transition hover:border-slate-700 hover:bg-slate-850 cursor-grab active:cursor-grabbing"
    >
      <div>
        {/* Header row: Priority + Task ID + Actions */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={`rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${getPriorityStyle(
                task.priority
              )}`}
            >
              {task.priority}
            </span>
            <span className="text-[10px] font-mono text-slate-500">{task.id}</span>
          </div>

          <div className="flex items-center gap-1 opacity-70 group-hover:opacity-100 transition">
            <button
              onClick={() => onEdit(task)}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
              title="Edit Task"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => onDelete(task.id)}
              className="rounded p-1 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400"
              title="Delete Task"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h4 className="mt-2 text-sm font-semibold text-slate-100 leading-snug">
          {task.title}
        </h4>

        {/* Description */}
        {task.description && (
          <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {task.description}
          </p>
        )}
      </div>

      {/* Footer row: Assignee + Move arrows */}
      <div className="mt-3.5 flex items-center justify-between border-t border-slate-800/80 pt-2.5">
        <div className="flex items-center gap-1.5 text-xs text-slate-300">
          <User className="h-3.5 w-3.5 text-slate-500" />
          <span className="truncate max-w-[110px]">{task.assignee}</span>
        </div>

        {/* Move Arrows */}
        <div className="flex items-center gap-0.5">
          {canMoveLeft && (
            <button
              onClick={() => onMove(task.id, statusFlow[currentIndex - 1])}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              title={`Move to ${statusFlow[currentIndex - 1]}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
          )}
          {canMoveRight && (
            <button
              onClick={() => onMove(task.id, statusFlow[currentIndex + 1])}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              title={`Move to ${statusFlow[currentIndex + 1]}`}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
