import { NextRequest, NextResponse } from 'next/server';
import * as kanbanService from '@/lib/kanban-service';
import { PermissionLevel, TaskPriority, TaskStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

function evaluatePermission(
  action: 'READ' | 'WRITE' | 'DELETE',
  level: PermissionLevel
): { allowed: boolean; reason?: string } {
  if (action === 'READ') return { allowed: true };
  if (action === 'WRITE') {
    if (level === 'READ_ONLY') {
      return {
        allowed: false,
        reason: `[MCP Permission Error]: The MCP Server is in READ_ONLY mode. Mutation is prohibited.`,
      };
    }
    return { allowed: true };
  }
  if (action === 'DELETE') {
    if (level === 'READ_ONLY' || level === 'RESTRICTED') {
      return {
        allowed: false,
        reason: `[MCP Permission Error]: Deletion requires ADMIN permission level. Current simulated level: [${level}].`,
      };
    }
    return { allowed: true };
  }
  return { allowed: true };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tool, args = {}, permissionLevel = 'ADMIN' } = body;

    const simLevel = (permissionLevel as PermissionLevel) || 'ADMIN';
    const timestamp = new Date().toISOString();

    let result: any = null;
    let isError = false;

    switch (tool) {
      case 'list_tasks': {
        const perm = evaluatePermission('READ', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else {
          const tasks = kanbanService.getTasks(args);
          result = {
            count: tasks.length,
            filters: args,
            tasks,
          };
        }
        break;
      }

      case 'get_task': {
        const perm = evaluatePermission('READ', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else {
          const task = kanbanService.getTaskById(args.id);
          if (!task) {
            result = { error: `Task "${args.id}" not found` };
            isError = true;
          } else {
            result = task;
          }
        }
        break;
      }

      case 'create_task': {
        const perm = evaluatePermission('WRITE', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else if (!args.title) {
          result = { error: 'Missing required field: title' };
          isError = true;
        } else {
          const task = kanbanService.createTask(
            {
              title: args.title,
              description: args.description,
              status: (args.status as TaskStatus) || 'todo',
              priority: (args.priority as TaskPriority) || 'medium',
              assignee: args.assignee,
              tags: args.tags,
              due_date: args.due_date,
            },
            'AI_MCP'
          );
          result = {
            message: `Created task "${task.title}" (ID: ${task.id})`,
            task,
          };
        }
        break;
      }

      case 'update_task': {
        const perm = evaluatePermission('WRITE', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else if (!args.id) {
          result = { error: 'Missing required field: id' };
          isError = true;
        } else {
          const updated = kanbanService.updateTask(
            args.id,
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
          if (!updated) {
            result = { error: `Task "${args.id}" not found` };
            isError = true;
          } else {
            result = { message: `Updated task ${args.id}`, task: updated };
          }
        }
        break;
      }

      case 'move_task_status': {
        const perm = evaluatePermission('WRITE', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else if (!args.id || !args.status) {
          result = { error: 'Missing required fields: id, status' };
          isError = true;
        } else {
          const moved = kanbanService.moveTask(args.id, args.status as TaskStatus, undefined, 'AI_MCP');
          if (!moved) {
            result = { error: `Task "${args.id}" not found` };
            isError = true;
          } else {
            result = {
              message: `Moved task ${args.id} to [${args.status}]`,
              task: moved,
            };
          }
        }
        break;
      }

      case 'delete_task': {
        const perm = evaluatePermission('DELETE', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else if (!args.id) {
          result = { error: 'Missing required field: id' };
          isError = true;
        } else {
          const existing = kanbanService.getTaskById(args.id);
          const deleted = kanbanService.deleteTask(args.id, 'AI_MCP');
          if (!deleted) {
            result = { error: `Task "${args.id}" not found` };
            isError = true;
          } else {
            result = {
              message: `Task ${args.id} ("${existing?.title}") permanently deleted`,
            };
          }
        }
        break;
      }

      case 'bulk_create_tasks': {
        const perm = evaluatePermission('WRITE', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else if (!Array.isArray(args.tasks) || args.tasks.length === 0) {
          result = { error: 'Missing or empty tasks array' };
          isError = true;
        } else {
          const created = kanbanService.bulkCreateTasks(args.tasks, 'AI_MCP');
          result = {
            message: `Created ${created.length} tasks in bulk via MCP`,
            count: created.length,
            tasks: created,
          };
        }
        break;
      }

      case 'get_board_summary': {
        const perm = evaluatePermission('READ', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else {
          result = kanbanService.getBoardStats();
        }
        break;
      }

      case 'get_audit_log': {
        const perm = evaluatePermission('READ', simLevel);
        if (!perm.allowed) {
          result = { error: perm.reason };
          isError = true;
        } else {
          result = kanbanService.getActivityLogs(args.limit || 20);
        }
        break;
      }

      default:
        return NextResponse.json(
          {
            success: false,
            error: `Unknown MCP tool: "${tool}"`,
          },
          { status: 400 }
        );
    }

    // Return in standard MCP JSON-RPC tool result format
    const mcpResponse = {
      jsonrpc: '2.0',
      result: {
        content: [
          {
            type: 'text',
            text: JSON.stringify(result, null, 2),
          },
        ],
        isError,
      },
    };

    return NextResponse.json({
      success: !isError,
      tool,
      args,
      simulatedPermission: simLevel,
      timestamp,
      rawMcpResponse: mcpResponse,
      parsedResult: result,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
