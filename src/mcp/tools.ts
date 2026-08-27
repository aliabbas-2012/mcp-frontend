import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import * as kanbanService from '../lib/kanban-service';
import { checkPermission } from './permissions';
import { TaskPriority, TaskStatus } from '../lib/types';

export function registerTools(server: McpServer) {
  // 1. list_tasks
  server.tool(
    'list_tasks',
    'List tasks on the Kanban board with optional filters (status, priority, assignee, tag, search keyword, limit).',
    {
      status: z
        .enum(['todo', 'in_progress', 'in_review', 'done'])
        .optional()
        .describe('Filter tasks by column status: todo, in_progress, in_review, done'),
      priority: z
        .enum(['low', 'medium', 'high', 'urgent'])
        .optional()
        .describe('Filter tasks by priority: low, medium, high, urgent'),
      assignee: z.string().optional().describe('Filter by assignee name (case-insensitive substring)'),
      tag: z.string().optional().describe('Filter by specific tag'),
      search: z.string().optional().describe('Search query matching task title, description, or tags'),
      limit: z.number().int().positive().max(100).optional().describe('Max number of tasks to return (default: all)'),
    },
    async (args) => {
      const perm = checkPermission('READ');
      if (!perm.allowed) {
        return {
          content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }],
          isError: true,
        };
      }

      const tasks = kanbanService.getTasks(args);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                count: tasks.length,
                filters: args,
                tasks: tasks.map((t) => ({
                  id: t.id,
                  title: t.title,
                  status: t.status,
                  priority: t.priority,
                  assignee: t.assignee,
                  tags: t.tags,
                  due_date: t.due_date,
                  description: t.description,
                })),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 2. get_task
  server.tool(
    'get_task',
    'Retrieve full details of a specific Kanban task by its ID.',
    {
      id: z.string().describe('The unique task ID (e.g., task-101)'),
    },
    async ({ id }) => {
      const perm = checkPermission('READ');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const task = kanbanService.getTaskById(id);
      if (!task) {
        return {
          content: [{ type: 'text', text: `Task with ID "${id}" not found on the board.` }],
          isError: true,
        };
      }

      return {
        content: [{ type: 'text', text: JSON.stringify(task, null, 2) }],
      };
    }
  );

  // 3. create_task
  server.tool(
    'create_task',
    'Create a new Kanban task on the board.',
    {
      title: z.string().min(1).describe('Title / summary of the task'),
      description: z.string().optional().describe('Detailed description or acceptance criteria'),
      status: z
        .enum(['todo', 'in_progress', 'in_review', 'done'])
        .optional()
        .default('todo')
        .describe('Initial column status (default: todo)'),
      priority: z
        .enum(['low', 'medium', 'high', 'urgent'])
        .optional()
        .default('medium')
        .describe('Priority level: low, medium, high, urgent (default: medium)'),
      assignee: z.string().optional().describe('Assigned team member name'),
      tags: z.array(z.string()).optional().describe('Tags/labels for categorization (e.g. ["frontend", "bug"])'),
      due_date: z.string().optional().describe('Due date in YYYY-MM-DD format'),
    },
    async (args) => {
      const perm = checkPermission('WRITE');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const task = kanbanService.createTask(
        {
          title: args.title,
          description: args.description,
          status: args.status as TaskStatus,
          priority: args.priority as TaskPriority,
          assignee: args.assignee,
          tags: args.tags,
          due_date: args.due_date,
        },
        'AI_MCP'
      );

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Successfully created task "${task.title}" with ID ${task.id}`,
                task,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 4. update_task
  server.tool(
    'update_task',
    'Update details (title, description, status, priority, assignee, tags, due date) of an existing task.',
    {
      id: z.string().describe('The ID of the task to update'),
      title: z.string().optional().describe('New title for the task'),
      description: z.string().optional().describe('New description for the task'),
      status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional().describe('New column status'),
      priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().describe('New priority level'),
      assignee: z.string().optional().describe('New assignee name'),
      tags: z.array(z.string()).optional().describe('New array of tags'),
      due_date: z.string().nullable().optional().describe('New due date in YYYY-MM-DD format (or null to clear)'),
    },
    async (args) => {
      const perm = checkPermission('WRITE');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const existing = kanbanService.getTaskById(args.id);
      if (!existing) {
        return {
          content: [{ type: 'text', text: `Task with ID "${args.id}" not found.` }],
          isError: true,
        };
      }

      const updated = kanbanService.updateTask(
        args.id,
        {
          title: args.title,
          description: args.description,
          status: args.status as TaskStatus | undefined,
          priority: args.priority as TaskPriority | undefined,
          assignee: args.assignee,
          tags: args.tags,
          due_date: args.due_date,
        },
        'AI_MCP'
      );

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Successfully updated task ${args.id}`,
                task: updated,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 5. move_task_status
  server.tool(
    'move_task_status',
    'Move a task to a different Kanban column (todo, in_progress, in_review, done).',
    {
      id: z.string().describe('The ID of the task to move'),
      status: z
        .enum(['todo', 'in_progress', 'in_review', 'done'])
        .describe('The target column status'),
    },
    async ({ id, status }) => {
      const perm = checkPermission('WRITE');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const task = kanbanService.getTaskById(id);
      if (!task) {
        return {
          content: [{ type: 'text', text: `Task with ID "${id}" not found.` }],
          isError: true,
        };
      }

      const prevStatus = task.status;
      const moved = kanbanService.moveTask(id, status as TaskStatus, undefined, 'AI_MCP');

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Moved task "${task.title}" (${id}) from [${prevStatus}] to [${status}]`,
                task: moved,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 6. delete_task
  server.tool(
    'delete_task',
    'Delete a task permanently from the Kanban board. (Requires ADMIN permission).',
    {
      id: z.string().describe('The ID of the task to delete'),
    },
    async ({ id }) => {
      const perm = checkPermission('DELETE');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const existing = kanbanService.getTaskById(id);
      if (!existing) {
        return {
          content: [{ type: 'text', text: `Task with ID "${id}" not found.` }],
          isError: true,
        };
      }

      kanbanService.deleteTask(id, 'AI_MCP');

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Task "${existing.title}" (ID: ${id}) was deleted permanently.`,
                deletedTask: existing,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 7. bulk_create_tasks
  server.tool(
    'bulk_create_tasks',
    'Create multiple tasks at once. Ideal for breaking down features, sprint planning, or importing action items.',
    {
      tasks: z
        .array(
          z.object({
            title: z.string().min(1).describe('Task title'),
            description: z.string().optional().describe('Task description'),
            status: z.enum(['todo', 'in_progress', 'in_review', 'done']).optional().default('todo'),
            priority: z.enum(['low', 'medium', 'high', 'urgent']).optional().default('medium'),
            assignee: z.string().optional().default('Unassigned'),
            tags: z.array(z.string()).optional().default([]),
            due_date: z.string().optional(),
          })
        )
        .min(1)
        .describe('List of tasks to create'),
    },
    async ({ tasks }) => {
      const perm = checkPermission('WRITE');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const created = kanbanService.bulkCreateTasks(
        tasks.map((t) => ({
          title: t.title,
          description: t.description,
          status: t.status as TaskStatus,
          priority: t.priority as TaskPriority,
          assignee: t.assignee,
          tags: t.tags,
          due_date: t.due_date,
        })),
        'AI_MCP'
      );

      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                message: `Successfully created ${created.length} tasks in bulk.`,
                count: created.length,
                tasks: created,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // 8. get_board_summary
  server.tool(
    'get_board_summary',
    'Get aggregated statistics and status counts across the entire Kanban board.',
    {},
    async () => {
      const perm = checkPermission('READ');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const stats = kanbanService.getBoardStats();
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(stats, null, 2),
          },
        ],
      };
    }
  );

  // 9. get_audit_log
  server.tool(
    'get_audit_log',
    'Inspect the recent activity log showing actions performed by users and AI MCP agents.',
    {
      limit: z.number().int().positive().max(100).optional().default(20).describe('Number of recent logs to fetch'),
    },
    async ({ limit }) => {
      const perm = checkPermission('READ');
      if (!perm.allowed) {
        return { content: [{ type: 'text', text: `Permission Denied: ${perm.reason}` }], isError: true };
      }

      const logs = kanbanService.getActivityLogs(limit);
      return {
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                count: logs.length,
                logs,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );
}
