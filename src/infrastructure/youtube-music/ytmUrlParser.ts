export function extractPlaylistId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^(PL|OLAK5uy_|RDCLAK5uy_|UU|FL|LL)[A-Za-z0-9_-]{6,}$/.test(trimmed)) {
    return trimmed;
  }
  if (/^VL(PL|OLAK5uy_|RDCLAK5uy_|UU|FL|LL)[A-Za-z0-9_-]{6,}$/.test(trimmed)) {
    return trimmed.slice(2);
  }

  try {
    const normalized = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    const list = url.searchParams.get('list');
    if (list && /^[A-Za-z0-9_-]{6,}$/.test(list)) {
      return list;
    }
  } catch {
    // ignore URL parse error
  }

  const match = trimmed.match(/[?&]list=([A-Za-z0-9_-]{6,})/);
  return match ? match[1] : null;
}

export function extractVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const normalized = trimmed.startsWith('http') ? trimmed : `https://${trimmed}`;
    const url = new URL(normalized);
    if (url.hostname.includes('youtu.be')) {
      const seg = url.pathname.split('/').filter(Boolean)[0];
      if (seg && /^[A-Za-z0-9_-]{11}$/.test(seg)) return seg;
    }
    const v = url.searchParams.get('v');
    if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v;
    const shortsMatch = url.pathname.match(/\/(?:shorts|embed)\/([A-Za-z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];
  } catch {
    // ignore
  }

  const match = trimmed.match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function resizeYtmThumbnail(rawUrl: string, sizePx: number): string {
  if (!rawUrl) return rawUrl;
  // Google usercontent / yt3 URLs support =w{W}-h{H}-l90-rj
  if (/(?:yt3|lh3)\.googleusercontent\.com/.test(rawUrl)) {
    if (/=w\d+-h\d+/.test(rawUrl)) {
      return rawUrl.replace(/=w\d+-h\d+[^&\s]*/, `=w${sizePx}-h${sizePx}-l90-rj`);
    }
    if (/=s\d+/.test(rawUrl)) {
      return rawUrl.replace(/=s\d+[^&\s]*/, `=w${sizePx}-h${sizePx}-l90-rj`);
    }
    return `${rawUrl}=w${sizePx}-h${sizePx}-l90-rj`;
  }
  return rawUrl;
}
