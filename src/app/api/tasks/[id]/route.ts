import { NextRequest, NextResponse } from 'next/server';
import * as kanbanService from '@/lib/kanban-service';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const task = kanbanService.getTaskById(params.id);
    if (!task) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, task });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const actor = body.actor === 'AI_MCP' ? 'AI_MCP' : 'USER';

    // If moving status specifically
    if (body.action === 'move' && body.status) {
      const moved = kanbanService.moveTask(params.id, body.status, body.position, actor);
      if (!moved) {
        return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, task: moved });
    }

    const updated = kanbanService.updateTask(
      params.id,
      {
        title: body.title,
        description: body.description,
        status: body.status,
        priority: body.priority,
        assignee: body.assignee,
        tags: body.tags,
        due_date: body.due_date,
        position: body.position,
      },
      actor
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, task: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const actor = searchParams.get('actor') === 'AI_MCP' ? 'AI_MCP' : 'USER';

    const deleted = kanbanService.deleteTask(params.id, actor);
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Task not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: `Task ${params.id} deleted` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
