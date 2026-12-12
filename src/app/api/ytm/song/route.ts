import { NextResponse } from 'next/server';
import { fetchYtmSong } from '@/infrastructure/youtube-music/ytmInnertubeClient';
import { extractVideoId } from '@/infrastructure/youtube-music/ytmUrlParser';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = searchParams.get('v') || '';
    const videoId = extractVideoId(raw) || raw.trim();

    if (!videoId || !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
      return NextResponse.json(
        { error: 'Missing or invalid YouTube video ID.' },
        { status: 400 }
      );
    }

    const track = await fetchYtmSong(videoId);
    return NextResponse.json(
      { track },
      { headers: { 'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400' } }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch YouTube Music track.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
