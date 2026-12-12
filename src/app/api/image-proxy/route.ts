const ALLOWED_IMAGE_HOSTS = [
  '.googleusercontent.com',
  '.ytimg.com',
  '.ggpht.com',
];

function isAllowedHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return ALLOWED_IMAGE_HOSTS.some(
    (suffix) => lower === suffix.slice(1) || lower.endsWith(suffix)
  );
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const target = searchParams.get('url') || '';
    if (!target) {
      return new Response('Missing url parameter', { status: 400 });
    }

    const parsed = new URL(target);
    if (parsed.protocol !== 'https:' || !isAllowedHost(parsed.hostname)) {
      return new Response('Image host not allowed', { status: 403 });
    }

    const upstream = await fetch(parsed.toString(), {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!upstream.ok) {
      return new Response('Upstream image error', { status: upstream.status });
    }

    const contentType = upstream.headers.get('content-type') || 'image/jpeg';
    const body = await upstream.arrayBuffer();

    return new Response(body, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch {
    return new Response('Invalid image proxy request', { status: 400 });
  }
}
