import { NextRequest, NextResponse } from 'next/server';
import * as kanbanService from '@/lib/kanban-service';
import { TaskPriority, TaskStatus } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') as TaskStatus) || undefined;
    const priority = (searchParams.get('priority') as TaskPriority) || undefined;
    const assignee = searchParams.get('assignee') || undefined;
    const tag = searchParams.get('tag') || undefined;
    const search = searchParams.get('search') || undefined;
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? parseInt(limitParam, 10) : undefined;

    const tasks = kanbanService.getTasks({
      status,
      priority,
      assignee,
      tag,
      search,
      limit,
    });

    return NextResponse.json({ success: true, tasks });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    if (!body.title || !body.title.trim()) {
      return NextResponse.json({ success: false, error: 'Title is required' }, { status: 400 });
    }

    const actor = body.actor === 'AI_MCP' ? 'AI_MCP' : 'USER';
    const task = kanbanService.createTask(
      {
        title: body.title,
        description: body.description,
        status: body.status,
        priority: body.priority,
        assignee: body.assignee,
        tags: body.tags,
        due_date: body.due_date,
      },
      actor
    );

    return NextResponse.json({ success: true, task }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
