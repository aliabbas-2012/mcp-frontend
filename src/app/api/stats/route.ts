import { NextResponse } from 'next/server';
import * as kanbanService from '@/lib/kanban-service';
import { getCurrentPermissionLevel } from '@/mcp/permissions';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const stats = kanbanService.getBoardStats();
    const permissionLevel = getCurrentPermissionLevel();
    return NextResponse.json({ success: true, stats, permissionLevel });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
