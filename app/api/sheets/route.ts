import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const url = process.env.APPS_SCRIPT_URL;
    if (!url) {
      return NextResponse.json({ success: false, error: 'APPS_SCRIPT_URL is not configured' }, { status: 500 });
    }

    const body = await request.json();
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const url = process.env.APPS_SCRIPT_URL;
    if (!url) {
      return NextResponse.json({ success: false, error: 'APPS_SCRIPT_URL is not configured' }, { status: 500 });
    }

    const { searchParams } = new URL(request.url);
    const params = searchParams.toString();
    
    const res = await fetch(`${url}?${params}`, {
      method: 'GET',
    });

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message || 'Server error' }, { status: 500 });
  }
}
