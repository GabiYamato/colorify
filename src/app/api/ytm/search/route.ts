import { NextResponse } from 'next/server';
import { searchYtmSongs } from '@/infrastructure/youtube-music/ytmInnertubeClient';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = (searchParams.get('q') || '').trim();
    const limitParam = Number(searchParams.get('limit') || '12');
    const limit = Math.max(1, Math.min(25, Number.isFinite(limitParam) ? limitParam : 12));

    if (!query) {
      return NextResponse.json(
        { error: 'Please provide a search query.' },
        { status: 400 }
      );
    }

    const results = await searchYtmSongs(query, limit);
    return NextResponse.json({ results });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'YouTube Music search failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
