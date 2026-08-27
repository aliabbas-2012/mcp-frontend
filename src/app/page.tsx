'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Task, CreateTaskInput, TaskStatus } from '@/lib/types';
import { fetchFromApi } from '@/lib/api-client';
import { Navbar } from '@/components/Navbar';
import { KanbanBoard } from '@/components/KanbanBoard';
import { TaskModal } from '@/components/TaskModal';
import { HowItWorksModal } from '@/components/HowItWorksModal';
import { ConnectLlmModal } from '@/components/ConnectLlmModal';

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isHowItWorksOpen, setIsHowItWorksOpen] = useState(false);
  const [isConnectLlmOpen, setIsConnectLlmOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [defaultStatusForNew, setDefaultStatusForNew] = useState<TaskStatus>('todo');

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch all board data from Laravel API
  const fetchData = useCallback(async (showSpinner = false) => {
    try {
      if (showSpinner) setIsRefreshing(true);
      const data = await fetchFromApi('tasks');
      if (data.success) setTasks(data.tasks);
    } catch (err) {
      console.error('Failed to load tasks:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Live polling every 2.5 seconds to catch background MCP changes from Claude / Cursor
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData(false);
    }, 2500);
    return () => clearInterval(interval);
  }, [fetchData]);

  // Handle Save (Create / Update)
  const handleSaveTask = async (data: CreateTaskInput, id?: string) => {
    if (id) {
      const resData = await fetchFromApi(`tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
      if (!resData.success) throw new Error(resData.error || resData.message);
    } else {
      const resData = await fetchFromApi('tasks', {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (!resData.success) throw new Error(resData.error || resData.message);
    }
    await fetchData();
  };

  // Handle Move
  const handleMoveTask = async (id: string, newStatus: TaskStatus) => {
    try {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status: newStatus } : t))
      );

      // Support both Laravel move endpoint (/tasks/:id/move) and direct patch
      await fetchFromApi(`tasks/${id}/move`, {
        method: 'PATCH',
        body: JSON.stringify({ status: newStatus }),
      }).catch(async () => {
        await fetchFromApi(`tasks/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: newStatus }),
        });
      });

      await fetchData();
    } catch (err) {
      await fetchData();
    }
  };

  // Handle Delete
  const handleDeleteTask = async (id: string) => {
    if (!confirm(`Delete task ${id}?`)) return;
    try {
      const resData = await fetchFromApi(`tasks/${id}`, { method: 'DELETE' });
      if (!resData.success) alert(resData.error || resData.message);
      await fetchData();
    } catch (err: any) {
      alert(err.message || 'Failed to delete');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col text-slate-100 selection:bg-purple-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        onOpenNewTask={() => {
          setEditingTask(null);
          setDefaultStatusForNew('todo');
          setIsTaskModalOpen(true);
        }}
        onOpenHowItWorks={() => setIsHowItWorksOpen(true)}
        onOpenConnectLlm={() => setIsConnectLlmOpen(true)}
        onRefresh={() => fetchData(true)}
        isRefreshing={isRefreshing}
      />

      {/* Main Content Area */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        {/* Kanban Board */}
        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-slate-800 bg-slate-900/40">
            <div className="h-7 w-7 animate-spin rounded-full border-2 border-purple-500 border-t-transparent" />
          </div>
        ) : (
          <KanbanBoard
            tasks={tasks}
            onOpenNewTask={(status = 'todo') => {
              setEditingTask(null);
              setDefaultStatusForNew(status);
              setIsTaskModalOpen(true);
            }}
            onEditTask={(task) => {
              setEditingTask(task);
              setIsTaskModalOpen(true);
            }}
            onDeleteTask={handleDeleteTask}
            onMoveTask={handleMoveTask}
          />
        )}
      </main>

      {/* Task Create / Edit Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => setIsTaskModalOpen(false)}
        onSave={handleSaveTask}
        task={editingTask}
        defaultStatus={defaultStatusForNew}
      />

      {/* How It Works Modal */}
      <HowItWorksModal
        isOpen={isHowItWorksOpen}
        onClose={() => setIsHowItWorksOpen(false)}
      />

      {/* Connect Your LLM Modal */}
      <ConnectLlmModal
        isOpen={isConnectLlmOpen}
        onClose={() => setIsConnectLlmOpen(false)}
      />
    </div>
  );
}
