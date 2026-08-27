import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import * as kanbanService from '../lib/kanban-service';
import { getCurrentPermissionLevel } from './permissions';

export function registerResources(server: McpServer) {
  // Resource 1: Board summary
  server.resource(
    'kanban-board-summary',
    'kanban://board/summary',
    {
      description: 'Real-time aggregated summary of the Kanban board including task counts per status and priority',
      mimeType: 'application/json',
    },
    async (uri) => {
      const stats = kanbanService.getBoardStats();
      const currentLevel = getCurrentPermissionLevel();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(
              {
                ...stats,
                mcp_permission_level: currentLevel,
                updated_at: new Date().toISOString(),
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // Resource 2: All tasks list
  server.resource(
    'kanban-all-tasks',
    'kanban://tasks',
    {
      description: 'Complete snapshot of all tasks currently on the Kanban board',
      mimeType: 'application/json',
    },
    async (uri) => {
      const tasks = kanbanService.getTasks();
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(tasks, null, 2),
          },
        ],
      };
    }
  );

  // Resource 3: Specific task by template
  server.resource(
    'kanban-task-detail',
    new ResourceTemplate('kanban://task/{id}', { list: undefined }),
    {
      description: 'Snapshot of a specific task by its ID',
      mimeType: 'application/json',
    },
    async (uri, { id }) => {
      const task = kanbanService.getTaskById(String(id));
      if (!task) {
        throw new Error(`Task ${id} not found.`);
      }
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(task, null, 2),
          },
        ],
      };
    }
  );

  // Resource 4: Board schema and workflow guidelines
  server.resource(
    'kanban-schema-guidelines',
    'kanban://schema',
    {
      description: 'Kanban schema, column workflow definition, priority rules, and permission levels',
      mimeType: 'text/markdown',
    },
    async (uri) => {
      const text = `# Kanban System MCP Protocol Schema

## Workflow Columns
1. **\`todo\`** (Backlog / To Do): Newly created tasks awaiting development.
2. **\`in_progress\`** (In Progress): Actively being worked on by an assignee.
3. **\`in_review\`** (Review): Work finished, undergoing code review, QA, or verification.
4. **\`done\`** (Done / Completed): Successfully reviewed and completed.

## Priority Levels
- **\`urgent\`**: Critical blocker or production outage. Requires immediate attention.
- **\`high\`**: Major feature or high-impact defect.
- **\`medium\`**: Standard development item or feature improvement.
- **\`low\`**: Nice-to-have, cosmetic, or non-urgent refactor.

## MCP Permission Modes
- **\`READ_ONLY\`**: Can query tasks, summary, and audit logs. All mutations are rejected.
- **\`RESTRICTED\`**: Can read, create, update, and move tasks. Deletion is rejected.
- **\`ADMIN\`**: Full CRUD permissions (can delete tasks).
`;
      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text,
          },
        ],
      };
    }
  );
}
