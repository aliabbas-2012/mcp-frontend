#!/usr/bin/env node
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createKanbanMcpServer } from './server';
import { getCurrentPermissionLevel } from './permissions';

async function main() {
  const level = getCurrentPermissionLevel();
  console.error(`[kanban-mcp-server] Starting Model Context Protocol Server (Permission Level: ${level})...`);

  const server = createKanbanMcpServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
  console.error(`[kanban-mcp-server] Connected to stdio transport. Listening for MCP requests.`);
}

main().catch((err) => {
  console.error('[kanban-mcp-server] Fatal error in MCP server:', err);
  process.exit(1);
});
