import { NextRequest, NextResponse } from 'next/server';
import { processNaturalLanguagePrompt } from '@/lib/ai-copilot';
import { PermissionLevel } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { prompt, permissionLevel = 'ADMIN' } = body;

    if (!prompt || !prompt.trim()) {
      return NextResponse.json({ success: false, error: 'Prompt is required' }, { status: 400 });
    }

    const result = await processNaturalLanguagePrompt(
      prompt.trim(),
      permissionLevel as PermissionLevel
    );

    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
