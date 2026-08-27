import { getDb, SCENARIOS, seedScenario } from './db';
import {
  Task,
  TaskStatus,
  TaskPriority,
  ActivityLog,
  BoardStats,
  CreateTaskInput,
  UpdateTaskInput,
  FilterOptions,
  Subtask,
  AssigneeWorkload,
} from './types';

// Helper to format task row from database
function formatTask(row: any): Task {
  let tags: string[] = [];
  try {
    tags = typeof row.tags === 'string' ? JSON.parse(row.tags) : row.tags || [];
  } catch {
    tags = [];
  }

  let subtasks: Subtask[] = [];
  try {
    subtasks = typeof row.subtasks === 'string' ? JSON.parse(row.subtasks) : row.subtasks || [];
  } catch {
    subtasks = [];
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    status: row.status as TaskStatus,
    priority: row.priority as TaskPriority,
    assignee: row.assignee || 'Unassigned',
    tags: Array.isArray(tags) ? tags : [],
    due_date: row.due_date || null,
    position: Number(row.position) || 0,
    points: Number(row.points) || 3,
    subtasks: Array.isArray(subtasks) ? subtasks : [],
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

export function logActivity(
  action: ActivityLog['action'],
  details: string,
  taskId: string | null = null,
  actor: 'USER' | 'AI_MCP' = 'USER',
  executionMs: number = 0
): ActivityLog {
  const db = getDb();
  const id = `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const timestamp = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO activity_logs (id, task_id, action, actor, details, execution_ms, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  stmt.run(id, taskId, action, actor, details, executionMs, timestamp);

  return { id, task_id: taskId, action, actor, details, timestamp, execution_ms: executionMs };
}

export function getTasks(filter?: FilterOptions): Task[] {
  const db = getDb();
  let query = 'SELECT * FROM tasks WHERE 1=1';
  const params: any[] = [];

  if (filter?.status) {
    query += ' AND status = ?';
    params.push(filter.status);
  }

  if (filter?.priority) {
    query += ' AND priority = ?';
    params.push(filter.priority);
  }

  if (filter?.assignee) {
    query += ' AND LOWER(assignee) LIKE LOWER(?)';
    params.push(`%${filter.assignee}%`);
  }

  if (filter?.search) {
    query += ' AND (LOWER(title) LIKE LOWER(?) OR LOWER(description) LIKE LOWER(?) OR LOWER(tags) LIKE LOWER(?))';
    const s = `%${filter.search}%`;
    params.push(s, s, s);
  }

  query += ' ORDER BY status ASC, position ASC, created_at DESC';

  if (filter?.limit) {
    query += ' LIMIT ?';
    params.push(filter.limit);
  }

  const rows = db.prepare(query).all(...params);
  let tasks = rows.map(formatTask);

  if (filter?.tag) {
    const targetTag = filter.tag.toLowerCase();
    tasks = tasks.filter((t) => t.tags.some((tag) => tag.toLowerCase() === targetTag));
  }

  return tasks;
}

export function getTaskById(id: string): Task | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
  if (!row) return null;
  return formatTask(row);
}

export function createTask(
  input: CreateTaskInput,
  actor: 'USER' | 'AI_MCP' = 'USER',
  executionMs: number = 0
): Task {
  const db = getDb();
  const now = new Date().toISOString();
  const id = `task-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 5)}`;
  const status: TaskStatus = input.status || 'todo';
  const priority: TaskPriority = input.priority || 'medium';
  const assignee = input.assignee?.trim() || 'Unassigned';
  const tags = JSON.stringify(input.tags || []);
  const dueDate = input.due_date || null;
  const description = input.description?.trim() || '';
  const points = input.points !== undefined ? input.points : 3;
  const subtasks = JSON.stringify(input.subtasks || []);

  const maxPosRow = db
    .prepare('SELECT MAX(position) as max_pos FROM tasks WHERE status = ?')
    .get(status) as { max_pos: number | null };
  const position = (maxPosRow?.max_pos ?? -1) + 1;

  const stmt = db.prepare(`
    INSERT INTO tasks (id, title, description, status, priority, assignee, tags, due_date, position, points, subtasks, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    input.title.trim(),
    description,
    status,
    priority,
    assignee,
    tags,
    dueDate,
    position,
    points,
    subtasks,
    now,
    now
  );

  logActivity(
    'CREATE',
    `Created task "${input.title}" (${points} pts) with priority [${priority}] in [${status}]`,
    id,
    actor,
    executionMs
  );

  return getTaskById(id)!;
}

export function updateTask(
  id: string,
  input: UpdateTaskInput,
  actor: 'USER' | 'AI_MCP' = 'USER',
  executionMs: number = 0
): Task | null {
  const db = getDb();
  const existing = getTaskById(id);
  if (!existing) return null;

  const updates: string[] = [];
  const params: any[] = [];

  if (input.title !== undefined) {
    updates.push('title = ?');
    params.push(input.title.trim());
  }
  if (input.description !== undefined) {
    updates.push('description = ?');
    params.push(input.description.trim());
  }
  if (input.status !== undefined) {
    updates.push('status = ?');
    params.push(input.status);
  }
  if (input.priority !== undefined) {
    updates.push('priority = ?');
    params.push(input.priority);
  }
  if (input.assignee !== undefined) {
    updates.push('assignee = ?');
    params.push(input.assignee.trim());
  }
  if (input.tags !== undefined) {
    updates.push('tags = ?');
    params.push(JSON.stringify(input.tags));
  }
  if (input.due_date !== undefined) {
    updates.push('due_date = ?');
    params.push(input.due_date);
  }
  if (input.position !== undefined) {
    updates.push('position = ?');
    params.push(input.position);
  }
  if (input.points !== undefined) {
    updates.push('points = ?');
    params.push(input.points);
  }
  if (input.subtasks !== undefined) {
    updates.push('subtasks = ?');
    params.push(JSON.stringify(input.subtasks));
  }

  if (updates.length === 0) return existing;

  const now = new Date().toISOString();
  updates.push('updated_at = ?');
  params.push(now);
  params.push(id);

  db.prepare(`UPDATE tasks SET ${updates.join(', ')} WHERE id = ?`).run(...params);

  logActivity(
    'UPDATE',
    `Updated task "${existing.title}" (ID: ${id})`,
    id,
    actor,
    executionMs
  );

  return getTaskById(id);
}

export function moveTask(
  id: string,
  newStatus: TaskStatus,
  newPosition?: number,
  actor: 'USER' | 'AI_MCP' = 'USER',
  executionMs: number = 0
): Task | null {
  const db = getDb();
  const existing = getTaskById(id);
  if (!existing) return null;

  const oldStatus = existing.status;
  const now = new Date().toISOString();

  let targetPos = newPosition;
  if (targetPos === undefined) {
    const maxPosRow = db
      .prepare('SELECT MAX(position) as max_pos FROM tasks WHERE status = ?')
      .get(newStatus) as { max_pos: number | null };
    targetPos = (maxPosRow?.max_pos ?? -1) + 1;
  }

  db.prepare('UPDATE tasks SET status = ?, position = ?, updated_at = ? WHERE id = ?').run(
    newStatus,
    targetPos,
    now,
    id
  );

  logActivity(
    'MOVE',
    `Moved task "${existing.title}" from [${oldStatus}] to [${newStatus}]`,
    id,
    actor,
    executionMs
  );

  return getTaskById(id);
}

export function deleteTask(
  id: string,
  actor: 'USER' | 'AI_MCP' = 'USER',
  executionMs: number = 0
): boolean {
  const db = getDb();
  const existing = getTaskById(id);
  if (!existing) return false;

  db.prepare('DELETE FROM tasks WHERE id = ?').run(id);

  logActivity(
    'DELETE',
    `Deleted task "${existing.title}" (ID: ${id})`,
    id,
    actor,
    executionMs
  );

  return true;
}

export function toggleSubtask(
  taskId: string,
  subtaskId: string,
  actor: 'USER' | 'AI_MCP' = 'USER'
): Task | null {
  const task = getTaskById(taskId);
  if (!task) return null;

  const updatedSubtasks = task.subtasks.map((st) =>
    st.id === subtaskId ? { ...st, completed: !st.completed } : st
  );

  return updateTask(taskId, { subtasks: updatedSubtasks }, actor);
}

export function bulkCreateTasks(
  tasksInput: CreateTaskInput[],
  actor: 'USER' | 'AI_MCP' = 'USER',
  executionMs: number = 0
): Task[] {
  const created: Task[] = [];
  const db = getDb();

  const insertTx = db.transaction(() => {
    for (const input of tasksInput) {
      const task = createTask(input, actor);
      created.push(task);
    }
  });

  insertTx();

  logActivity(
    'BULK_CREATE',
    `Bulk created ${tasksInput.length} tasks successfully via AI MCP`,
    null,
    actor,
    executionMs
  );

  return created;
}

export function loadDemoScenario(scenarioKey: string, actor: 'USER' | 'AI_MCP' = 'USER'): Task[] {
  const db = getDb();
  seedScenario(db, scenarioKey);
  return getTasks();
}

export function getBoardStats(): BoardStats {
  const db = getDb();
  const tasks = getTasks();

  const totalTasks = tasks.length;
  let totalPoints = 0;
  let completedPoints = 0;

  const byStatus: Record<TaskStatus, number> = {
    todo: 0,
    in_progress: 0,
    in_review: 0,
    done: 0,
  };

  const byPriority: Record<TaskPriority, number> = {
    low: 0,
    medium: 0,
    high: 0,
    urgent: 0,
  };

  let urgentCount = 0;
  let overdueCount = 0;
  const today = new Date().toISOString().split('T')[0];

  const workloadMap: Record<string, AssigneeWorkload> = {};

  tasks.forEach((t) => {
    totalPoints += t.points || 0;
    byStatus[t.status] = (byStatus[t.status] || 0) + 1;
    byPriority[t.priority] = (byPriority[t.priority] || 0) + 1;

    if (t.status === 'done') {
      completedPoints += t.points || 0;
    } else {
      if (t.priority === 'urgent') urgentCount++;
      if (t.due_date && t.due_date < today) overdueCount++;
    }

    const assignee = t.assignee || 'Unassigned';
    if (!workloadMap[assignee]) {
      workloadMap[assignee] = {
        name: assignee,
        task_count: 0,
        total_points: 0,
        in_progress_count: 0,
      };
    }
    workloadMap[assignee].task_count++;
    workloadMap[assignee].total_points += t.points || 0;
    if (t.status === 'in_progress') {
      workloadMap[assignee].in_progress_count++;
    }
  });

  const progressPercentage =
    totalPoints > 0 ? Math.round((completedPoints / totalPoints) * 100) : 0;

  const activityRow = db
    .prepare('SELECT COUNT(*) as count FROM activity_logs')
    .get() as { count: number };

  return {
    total_tasks: totalTasks,
    total_points: totalPoints,
    completed_points: completedPoints,
    progress_percentage: progressPercentage,
    by_status: byStatus,
    by_priority: byPriority,
    urgent_tasks_count: urgentCount,
    overdue_tasks_count: overdueCount,
    recent_activity_count: activityRow.count,
    workload: Object.values(workloadMap),
  };
}

export function getActivityLogs(limit: number = 30): ActivityLog[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT ?')
    .all(limit);

  return rows.map((r: any) => ({
    id: r.id,
    task_id: r.task_id,
    action: r.action,
    actor: r.actor,
    details: r.details,
    execution_ms: r.execution_ms || 0,
    timestamp: r.timestamp,
  }));
}
