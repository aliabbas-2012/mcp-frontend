import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerTools } from './tools';
import { registerResources } from './resources';
import { registerPrompts } from './prompts';
import { getCurrentPermissionLevel } from './permissions';

export function createKanbanMcpServer(): McpServer {
  const level = getCurrentPermissionLevel();

  const server = new McpServer(
    {
      name: 'kanban-mcp-server',
      version: '1.0.0',
    },
    {
      capabilities: {
        tools: {},
        resources: {},
        prompts: {},
        logging: {},
      },
    }
  );

  registerTools(server);
  registerResources(server);
  registerPrompts(server);

  return server;
}
