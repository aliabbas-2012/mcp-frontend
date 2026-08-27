import * as kanbanService from './kanban-service';
import { PermissionLevel, TaskPriority, TaskStatus, CopilotExecutionResult, Task } from './types';

export async function processNaturalLanguagePrompt(
  prompt: string,
  simulatedPermission: PermissionLevel = 'ADMIN'
): Promise<CopilotExecutionResult> {
  const startTime = Date.now();
  const lower = prompt.toLowerCase().trim();

  // Helper for permission evaluation
  const evalPerm = (action: 'READ' | 'WRITE' | 'DELETE') => {
    if (action === 'READ') return { allowed: true };
    if (action === 'WRITE') {
      if (simulatedPermission === 'READ_ONLY') {
        return {
          allowed: false,
          reason: `[MCP RBAC Guard]: Mutation denied. Current permission level is [READ_ONLY].`,
        };
      }
      return { allowed: true };
    }
    if (action === 'DELETE') {
      if (simulatedPermission === 'READ_ONLY' || simulatedPermission === 'RESTRICTED') {
        return {
          allowed: false,
          reason: `[MCP RBAC Guard]: Deletion requires [ADMIN] permission. Current level is [${simulatedPermission}].`,
        };
      }
      return { allowed: true };
    }
    return { allowed: true };
  };

  const allTasks = kanbanService.getTasks();

  // -------------------------------------------------------------
  // 1. SMART TASK EDITING BY PROMPT
  // (e.g. "Change priority of task-102 to urgent", "Assign task 'OAuth' to Alex",
  //        "Rename task-101 to ...", "Mark task-105 as done", "Set due date of task-102 to 2026-09-30")
  // -------------------------------------------------------------
  const isEditIntent =
    lower.includes('change') ||
    lower.includes('update') ||
    lower.includes('edit') ||
    lower.includes('modify') ||
    lower.includes('rename') ||
    lower.includes('assign') ||
    lower.includes('set priority') ||
    lower.includes('set status') ||
    lower.includes('set due date') ||
    lower.includes('mark as') ||
    lower.includes('make urgent') ||
    lower.includes('make high');

  // Ensure it's not a generic bulk creation prompt like "create task"
  if (isEditIntent && !lower.startsWith('create task') && !lower.startsWith('add task') && !lower.startsWith('new task')) {
    const perm = evalPerm('WRITE');
    if (!perm.allowed) {
      return makeResult(false, 'Edit Task', 'update_task', {}, perm.reason!, startTime, { error: perm.reason });
    }

    // A. Find Target Task by ID or Title match
    let targetTask: Task | null = null;

    // Check for explicit ID match (e.g. task-101, task-mt8m..., sec-201, #101)
    const idMatch = prompt.match(/\b(task-[a-z0-9-]+|sec-[a-z0-9-]+|app-[a-z0-9-]+|#?[0-9]{3,})\b/i);
    if (idMatch) {
      const searchId = idMatch[1].replace('#', '').toLowerCase();
      targetTask = allTasks.find(
        (t) => t.id.toLowerCase() === searchId || t.id.toLowerCase().includes(searchId)
      ) || null;
    }

    // If no direct ID found, search by title keywords
    if (!targetTask) {
      // Find matching task by longest common substring or title mention
      for (const t of allTasks) {
        const titleWords = t.title.toLowerCase().split(' ').filter((w) => w.length > 3);
        const hasMatch = titleWords.some((w) => lower.includes(w));
        if (hasMatch) {
          targetTask = t;
          break;
        }
      }
    }

    // Fallback: If prompt mentions "first task" or "urgent task"
    if (!targetTask) {
      if (lower.includes('urgent')) {
        targetTask = allTasks.find((t) => t.priority === 'urgent') || allTasks[0];
      } else if (allTasks.length > 0) {
        targetTask = allTasks[0];
      }
    }

    if (!targetTask) {
      return makeResult(
        false,
        'Edit Task',
        'update_task',
        {},
        'Could not identify which task to edit. Please specify the task ID (e.g. task-102) or title.',
        startTime,
        { error: 'task_not_found' }
      );
    }

    // B. Extract fields to update from prompt
    const updates: any = {};
    const changesMade: string[] = [];

    // 1. Check Priority
    if (lower.includes('urgent') || lower.includes('critical') || lower.includes('p0')) {
      updates.priority = 'urgent';
      changesMade.push('Priority ➔ Urgent');
    } else if (lower.includes('high priority') || lower.includes('priority to high') || lower.includes('make high')) {
      updates.priority = 'high';
      changesMade.push('Priority ➔ High');
    } else if (lower.includes('medium priority') || lower.includes('priority to medium') || lower.includes('make medium')) {
      updates.priority = 'medium';
      changesMade.push('Priority ➔ Medium');
    } else if (lower.includes('low priority') || lower.includes('priority to low') || lower.includes('make low')) {
      updates.priority = 'low';
      changesMade.push('Priority ➔ Low');
    }

    // 2. Check Status
    if (lower.includes('done') || lower.includes('completed') || lower.includes('finish') || lower.includes('resolved')) {
      updates.status = 'done';
      changesMade.push('Status ➔ Done');
    } else if (lower.includes('in_review') || lower.includes('in review') || lower.includes('review') || lower.includes('qa')) {
      updates.status = 'in_review';
      changesMade.push('Status ➔ In Review');
    } else if (lower.includes('in_progress') || lower.includes('in progress') || lower.includes('in-progress') || lower.includes('start')) {
      updates.status = 'in_progress';
      changesMade.push('Status ➔ In Progress');
    } else if (lower.includes('todo') || lower.includes('to do') || lower.includes('backlog')) {
      updates.status = 'todo';
      changesMade.push('Status ➔ To Do');
    }

    // 3. Check Assignee
    const assignMatch = prompt.match(/(?:assign(?:ee)?(?:\s+to)?|assigned to)\s+([A-Za-z0-9\s]+?)(?:\s+(?:and|with|set|priority|status|due)|\.|$)/i);
    if (assignMatch && assignMatch[1].trim()) {
      const newAssignee = assignMatch[1].trim();
      if (newAssignee.length > 1 && !['urgent', 'high', 'medium', 'low', 'done', 'todo'].includes(newAssignee.toLowerCase())) {
        updates.assignee = newAssignee;
        changesMade.push(`Assignee ➔ ${newAssignee}`);
      }
    }

    // 4. Check Rename / Title
    const renameMatch = prompt.match(/(?:rename(?:\s+to)?|title(?:\s+to)?|new title:?)\s+["']?([^"'\n]+?)["']?(?:\s+(?:and|with|set|priority|status|assign)|\.|$)/i);
    if (renameMatch && renameMatch[1].trim()) {
      updates.title = renameMatch[1].trim();
      changesMade.push(`Title ➔ "${updates.title}"`);
    }

    // 5. Check Due Date
    const dateMatch = prompt.match(/\b(202[0-9]-[0-1][0-9]-[0-3][0-9])\b/);
    if (dateMatch) {
      updates.due_date = dateMatch[1];
      changesMade.push(`Due Date ➔ ${dateMatch[1]}`);
    }

    // If no specific fields were extracted but user wanted to edit, set a smart default
    if (changesMade.length === 0) {
      if (lower.includes('assign')) {
        updates.assignee = 'Alice Chen';
        changesMade.push('Assignee ➔ Alice Chen');
      } else {
        updates.priority = targetTask.priority === 'urgent' ? 'high' : 'urgent';
        changesMade.push(`Priority ➔ ${updates.priority}`);
      }
    }

    // Execute update
    const updated = kanbanService.updateTask(targetTask.id, updates, 'AI_MCP', Date.now() - startTime);

    return makeResult(
      true,
      `Edit Task (${targetTask.id})`,
      'update_task',
      { id: targetTask.id, ...updates },
      `Successfully updated task "${targetTask.title}" (${targetTask.id}):\n${changesMade.map((c) => `• ${c}`).join('\n')}`,
      startTime,
      { updatedTask: updated, changes: changesMade }
    );
  }

  // -------------------------------------------------------------
  // 2. MOVE URGENT TASKS
  // -------------------------------------------------------------
  if (
    (lower.includes('urgent') || lower.includes('blocker')) &&
    (lower.includes('move') || lower.includes('start') || lower.includes('fast-track') || lower.includes('progress'))
  ) {
    const perm = evalPerm('WRITE');
    if (!perm.allowed) {
      return makeResult(false, 'Move Urgent Tasks', 'move_task_status', {}, perm.reason!, startTime, { error: perm.reason });
    }

    const urgentTasks = kanbanService.getTasks({ priority: 'urgent' }).filter((t) => t.status === 'todo');
    if (urgentTasks.length === 0) {
      const highTasks = kanbanService.getTasks({ status: 'todo' });
      if (highTasks.length > 0) {
        const target = highTasks[0];
        kanbanService.moveTask(target.id, 'in_progress', undefined, 'AI_MCP', Date.now() - startTime);
        return makeResult(
          true,
          'Move Task to In Progress',
          'move_task_status',
          { id: target.id, status: 'in_progress' },
          `Moved task "${target.title}" from [todo] ➔ [in_progress].`,
          startTime,
          { movedTask: target }
        );
      }
      return makeResult(
        true,
        'Analyze Urgent Tasks',
        'list_tasks',
        { priority: 'urgent' },
        `Checked board: All urgent tasks are already in progress or completed.`,
        startTime,
        { status: 'all_urgent_handled' }
      );
    }

    const moved = urgentTasks.map((t) =>
      kanbanService.moveTask(t.id, 'in_progress', undefined, 'AI_MCP', Date.now() - startTime)
    );

    return makeResult(
      true,
      'Fast-Track Urgent Blockers',
      'move_task_status',
      { taskIds: urgentTasks.map((t) => t.id), targetStatus: 'in_progress' },
      `Fast-tracked ${urgentTasks.length} urgent task(s) (${urgentTasks.map((t) => `"${t.title}"`).join(', ')}) to [in_progress].`,
      startTime,
      { count: moved.length, tasks: moved }
    );
  }

  // -------------------------------------------------------------
  // 3. DELETE COMPLETED TASKS
  // -------------------------------------------------------------
  if (lower.includes('delete') || lower.includes('remove') || lower.includes('clean up') || lower.includes('purge')) {
    const perm = evalPerm('DELETE');
    if (!perm.allowed) {
      return makeResult(
        false,
        'Delete Tasks (RBAC Guardrail)',
        'delete_task',
        {},
        perm.reason!,
        startTime,
        { error: perm.reason }
      );
    }

    const doneTasks = kanbanService.getTasks({ status: 'done' });
    if (doneTasks.length === 0) {
      return makeResult(
        true,
        'Clean Up Completed Tasks',
        'delete_task',
        {},
        'No completed tasks found in [Done] column to delete.',
        startTime,
        { deletedCount: 0 }
      );
    }

    doneTasks.forEach((t) => kanbanService.deleteTask(t.id, 'AI_MCP', Date.now() - startTime));

    return makeResult(
      true,
      'Purge Completed Tasks',
      'delete_task',
      { taskIds: doneTasks.map((t) => t.id) },
      `Permanently deleted ${doneTasks.length} finished task(s) from the board.`,
      startTime,
      { deletedCount: doneTasks.length }
    );
  }

  // -------------------------------------------------------------
  // 4. CREATE TASK
  // -------------------------------------------------------------
  if (lower.includes('create') || lower.includes('add task') || lower.includes('new task')) {
    const perm = evalPerm('WRITE');
    if (!perm.allowed) {
      return makeResult(false, 'Create Task', 'create_task', {}, perm.reason!, startTime, { error: perm.reason });
    }

    const titleMatch = prompt.replace(/create task:?|add task:?|new task:?/i, '').trim();
    const title = titleMatch || 'Autonomous AI Task';
    const isUrgent = lower.includes('urgent') || lower.includes('critical');

    const created = kanbanService.createTask(
      {
        title,
        description: `Created autonomously via natural language AI instruction: "${prompt}"`,
        status: 'todo',
        priority: isUrgent ? 'urgent' : 'high',
        assignee: 'AI Agent',
      },
      'AI_MCP',
      Date.now() - startTime
    );

    return makeResult(
      true,
      'Create Task via MCP',
      'create_task',
      { title, priority: isUrgent ? 'urgent' : 'high' },
      `Created task "${created.title}" (ID: ${created.id}) with priority [${created.priority}] in [todo] column.`,
      startTime,
      { task: created }
    );
  }

  // Default fallback: query board
  const tasks = kanbanService.getTasks({ search: prompt.length < 20 ? prompt : undefined });
  return makeResult(
    true,
    'Inspect Board Tasks',
    'list_tasks',
    { query: prompt },
    `Found ${tasks.length} tasks matching your request.`,
    startTime,
    { count: tasks.length, tasks }
  );
}

function makeResult(
  success: boolean,
  intent: string,
  tool: string,
  args: any,
  explanation: string,
  startTime: number,
  payload: any
): CopilotExecutionResult {
  const execution_ms = Math.max(8, Date.now() - startTime);
  return {
    success,
    intent,
    tool,
    args,
    explanation,
    execution_ms,
    rawMcpResponse: {
      jsonrpc: '2.0',
      result: {
        tool,
        content: [
          {
            type: 'text',
            text: JSON.stringify(payload, null, 2),
          },
        ],
        isError: !success,
      },
    },
    error: !success ? explanation : undefined,
  };
}
