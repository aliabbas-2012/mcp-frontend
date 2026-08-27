import { NextRequest, NextResponse } from 'next/server';
import * as kanbanService from '@/lib/kanban-service';

export const dynamic = 'force-dynamic';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { subtaskId } = body;
    const actor = body.actor === 'AI_MCP' ? 'AI_MCP' : 'USER';

    if (!subtaskId) {
      return NextResponse.json({ success: false, error: 'subtaskId is required' }, { status: 400 });
    }

    const updated = kanbanService.toggleSubtask(params.id, subtaskId, actor);
    if (!updated) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, task: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
