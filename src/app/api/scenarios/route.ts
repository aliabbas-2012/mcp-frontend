import { NextRequest, NextResponse } from 'next/server';
import { SCENARIOS } from '@/lib/db';
import * as kanbanService from '@/lib/kanban-service';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const list = Object.entries(SCENARIOS).map(([key, value]) => ({
      key,
      name: value.name,
      description: value.description,
      taskCount: value.tasks.length,
    }));
    return NextResponse.json({ success: true, scenarios: list });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { scenarioKey } = body;

    if (!scenarioKey || !SCENARIOS[scenarioKey]) {
      return NextResponse.json({ success: false, error: 'Invalid scenario key' }, { status: 400 });
    }

    const tasks = kanbanService.loadDemoScenario(scenarioKey, 'USER');
    return NextResponse.json({ success: true, scenarioKey, tasks });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
