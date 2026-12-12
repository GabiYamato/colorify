import { describe, expect, it } from 'vitest';
import { parseLikedSongsText } from '../takeoutParser';

describe('parseLikedSongsText', () => {
  it('rejects malformed JSON instead of searching random syntax lines', () => {
    expect(() => parseLikedSongsText('{ bad json: true')).toThrow();
    expect(() => parseLikedSongsText('[ { "videoId": ')).toThrow();
  });

  it('rejects random non-song prose/code lines', () => {
    expect(() =>
      parseLikedSongsText('Uncaught SyntaxError: Unexpected token')
    ).toThrow();
    expect(() =>
      parseLikedSongsText('<div>hello</div>\nconst x = 123;')
    ).toThrow();
  });

  it('parses valid JSON tracks and skips data: placeholder covers', () => {
    const json = JSON.stringify([
      {
        videoId: 'HZbsLxL7GeM',
        title: 'Dandelions',
        artist: 'Ruth B.',
        coverUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
      },
      {
        videoId: 'DNmTYUx0wqY',
        title: 'Track Two',
        artist: 'Artist Two',
        coverUrl: 'https://yt3.googleusercontent.com/abc=w120-h120-l90-rj',
      },
    ]);

    const res = parseLikedSongsText(json);
    expect(res).toHaveLength(2);
    expect(res[0].kind).toBe('videoId'); // data: placeholder falls back to server metadata lookup
    expect(res[1].kind).toBe('resolved');
    expect(res[1].resolvedTrack?.highResCoverUrl).toContain('=w544-h544-l90-rj');
  });

  it('parses valid Song - Artist lines and YouTube URLs', () => {
    const res = parseLikedSongsText(
      'https://music.youtube.com/watch?v=HZbsLxL7GeM\nDandelions - Ruth B.'
    );
    expect(res).toEqual([
      { kind: 'videoId', value: 'HZbsLxL7GeM' },
      { kind: 'query', value: 'Dandelions - Ruth B.' },
    ]);
  });
});
