export type TaskStatus = 'todo' | 'in_progress' | 'in_review' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee: string;
  tags: string[];
  due_date: string | null;
  position: number;
  points: number;
  subtasks: Subtask[];
  created_at: string;
  updated_at: string;
}

export interface Column {
  id: TaskStatus;
  title: string;
  description: string;
  wip_limit?: number;
}

export type PermissionLevel = 'READ_ONLY' | 'RESTRICTED' | 'ADMIN';

export interface ActivityLog {
  id: string;
  task_id: string | null;
  action: 'CREATE' | 'UPDATE' | 'MOVE' | 'DELETE' | 'BULK_CREATE' | 'SCENARIO_LOAD';
  actor: 'USER' | 'AI_MCP';
  details: string;
  timestamp: string;
  execution_ms?: number;
}

export interface AssigneeWorkload {
  name: string;
  task_count: number;
  total_points: number;
  in_progress_count: number;
}

export interface BoardStats {
  total_tasks: number;
  total_points: number;
  completed_points: number;
  progress_percentage: number;
  by_status: Record<TaskStatus, number>;
  by_priority: Record<TaskPriority, number>;
  urgent_tasks_count: number;
  overdue_tasks_count: number;
  recent_activity_count: number;
  workload: AssigneeWorkload[];
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  tags?: string[];
  due_date?: string | null;
  points?: number;
  subtasks?: Subtask[];
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  tags?: string[];
  due_date?: string | null;
  position?: number;
  points?: number;
  subtasks?: Subtask[];
}

export interface FilterOptions {
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee?: string;
  tag?: string;
  search?: string;
  limit?: number;
}

export interface CopilotExecutionResult {
  success: boolean;
  intent: string;
  tool: string;
  args: any;
  explanation: string;
  execution_ms: number;
  rawMcpResponse: any;
  error?: string;
}
