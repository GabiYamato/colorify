import { NextResponse } from 'next/server';
import { fetchYtmPlaylist } from '@/infrastructure/youtube-music/ytmInnertubeClient';
import { extractPlaylistId } from '@/infrastructure/youtube-music/ytmUrlParser';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawList = searchParams.get('list') || '';
    const playlistId = extractPlaylistId(rawList) || rawList.trim();

    if (!playlistId) {
      return NextResponse.json(
        { error: 'Missing or invalid YouTube Music playlist ID.' },
        { status: 400 }
      );
    }

    const result = await fetchYtmPlaylist(playlistId);
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to fetch YouTube Music playlist.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
