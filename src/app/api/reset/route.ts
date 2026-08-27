import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const apiUrl = process.env.NEXT_PUBLIC_KANBAN_API_URL || 'http://127.0.0.1:8000/api';
    const res = await fetch(`${apiUrl.replace(/\/$/, '')}/reset`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    });
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
