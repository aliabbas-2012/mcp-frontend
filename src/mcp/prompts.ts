import { z } from 'zod';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import * as kanbanService from '../lib/kanban-service';

export function registerPrompts(server: McpServer) {
  // Prompt 1: Daily Standup Summary
  server.prompt(
    'daily_standup_summary',
    'Generate a daily standup update based on tasks in progress and recently completed tasks on the Kanban board.',
    {},
    async () => {
      const inProgress = kanbanService.getTasks({ status: 'in_progress' });
      const inReview = kanbanService.getTasks({ status: 'in_review' });
      const done = kanbanService.getTasks({ status: 'done', limit: 10 });
      const urgent = kanbanService.getTasks({ priority: 'urgent' }).filter((t) => t.status !== 'done');

      const text = `You are a technical project lead conducting a daily engineering standup.
Here is the current snapshot of the Kanban board:

**🔥 Urgent / Potential Blockers (${urgent.length}):**
${urgent.map((t) => `- [${t.id}] ${t.title} (Assigned to: ${t.assignee})`).join('\n') || 'None'}

**⚡ In Progress (${inProgress.length}):**
${inProgress.map((t) => `- [${t.id}] ${t.title} (${t.priority} priority, Assignee: ${t.assignee})`).join('\n') || 'None'}

**👀 Under Review (${inReview.length}):**
${inReview.map((t) => `- [${t.id}] ${t.title} (Assignee: ${t.assignee})`).join('\n') || 'None'}

**✅ Recently Completed (${done.length}):**
${done.map((t) => `- [${t.id}] ${t.title} (${t.assignee})`).join('\n') || 'None'}

Please provide:
1. Executive Summary of sprint velocity and momentum.
2. Immediate blockers and risks needing attention today.
3. Recommended next actions for the engineering team.`;

      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text,
            },
          },
        ],
      };
    }
  );

  // Prompt 2: Sprint Planning / Feature Breakdown
  server.prompt(
    'sprint_planning',
    'Break down a new software feature into well-scoped Kanban tasks and prepare them for insertion.',
    {
      feature_title: z.string().describe('Title of the feature or requirement to plan'),
      description: z.string().describe('Detailed requirements or technical context'),
      target_assignee: z.string().optional().describe('Default engineer to assign tasks to'),
    },
    async ({ feature_title, description, target_assignee }) => {
      const text = `You are an agile technical architect.
A user wants to plan the following feature for the Kanban board:

**Feature:** ${feature_title}
**Requirements:**
${description}
${target_assignee ? `**Target Assignee:** ${target_assignee}` : ''}

Please:
1. Break this down into 3 to 6 logical, atomic Kanban tasks (e.g. database schema, backend API, frontend UI, testing/QA).
2. For each task, specify:
   - title
   - description (with clear acceptance criteria)
   - priority (low, medium, high, urgent)
   - status (default: 'todo')
   - suggested tags (e.g. ['backend', 'api'])
   - assignee (${target_assignee || 'suggest appropriate roles'})
3. Call the \`bulk_create_tasks\` tool to add these tasks directly to the Kanban board.`;

      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text,
            },
          },
        ],
      };
    }
  );

  // Prompt 3: Triage Backlog
  server.prompt(
    'triage_backlog',
    'Analyze tasks in the Backlog (todo column) and propose priority adjustments or assignments.',
    {},
    async () => {
      const todoTasks = kanbanService.getTasks({ status: 'todo' });
      const stats = kanbanService.getBoardStats();

      const text = `You are a product owner triaging the backlog.
Total board tasks: ${stats.total_tasks}
Backlog items to triage (${todoTasks.length}):
${todoTasks.map((t) => `- [${t.id}] "${t.title}" | Priority: ${t.priority} | Assignee: ${t.assignee} | Tags: ${t.tags.join(', ')} | Due: ${t.due_date || 'None'}`).join('\n')}

Review the backlog and:
1. Identify any tasks missing clear assignees, due dates, or appropriate priority.
2. Recommend any tasks that should be promoted to \`in_progress\` or reprioritized.
3. Use the \`update_task\` or \`move_task_status\` tools to apply your recommended adjustments if desired.`;

      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text,
            },
          },
        ],
      };
    }
  );
}
