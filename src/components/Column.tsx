'use client';

import React, { useState } from 'react';
import { Column as ColumnType, Task, TaskStatus } from '@/lib/types';
import { TaskCard } from './TaskCard';
import { Plus } from 'lucide-react';

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  onOpenNewTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  onMoveTask: (id: string, newStatus: TaskStatus) => void;
  onDropTask: (taskId: string, newStatus: TaskStatus) => void;
}

const columnHeaderStyles: Record<TaskStatus, { dot: string }> = {
  todo: { dot: 'bg-slate-400' },
  in_progress: { dot: 'bg-amber-400' },
  in_review: { dot: 'bg-indigo-400' },
  done: { dot: 'bg-emerald-400' },
};

export const Column: React.FC<ColumnProps> = ({
  column,
  tasks,
  onOpenNewTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
  onDropTask,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      onDropTask(taskId, column.id);
    }
  };

  const handleCardDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const headerStyle = columnHeaderStyles[column.id] || columnHeaderStyles.todo;

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col rounded-2xl border transition-all duration-200 ${
        isDragOver
          ? 'border-purple-500/80 bg-purple-950/20 shadow-lg shadow-purple-500/10'
          : 'border-slate-800/80 bg-slate-900/40'
      } p-3 sm:p-4 min-h-[460px]`}
    >
      {/* Column Header */}
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${headerStyle.dot}`} />
          <h3 className="text-sm font-bold text-slate-100">{column.title}</h3>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-xs font-semibold text-slate-300">
            {tasks.length}
          </span>
        </div>

        <button
          onClick={() => onOpenNewTask(column.id)}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
          title={`Add Task to ${column.title}`}
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {/* Task List */}
      <div className="flex flex-1 flex-col gap-3 overflow-y-auto pr-1">
        {tasks.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 p-6 text-center text-slate-500">
            <p className="text-xs">No tasks in this column</p>
            <button
              onClick={() => onOpenNewTask(column.id)}
              className="mt-2 text-xs font-medium text-purple-400 hover:underline"
            >
              + Create task
            </button>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
              onMove={onMoveTask}
              onDragStart={handleCardDragStart}
            />
          ))
        )}
      </div>
    </div>
  );
};
