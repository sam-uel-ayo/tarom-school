import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const fileId = searchParams.get('id');

  if (!fileId) {
    return NextResponse.json({ error: 'Missing file ID' }, { status: 400 });
  }

  try {
    const driveDownloadUrl = `https://drive.google.com/uc?export=download&id=${fileId}`;
    
    // Fetch the PDF from Google Drive in the background
    const res = await fetch(driveDownloadUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!res.ok) {
      throw new Error(`Failed to fetch from Google Drive: ${res.statusText}`);
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Return the response as a direct attachment file stream
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="report-card-${fileId}.pdf"`,
        'Cache-Control': 'no-store, max-age=0'
      },
    });
  } catch (error: any) {
    console.error('Error proxying PDF download:', error);
    return NextResponse.json(
      { error: 'Failed to download PDF. Please try again.' },
      { status: 500 }
    );
  }
}
