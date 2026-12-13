export function GET() {
  const clientId = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID || '').trim();
  const pubId = clientId.replace(/^ca-/, '');

  if (!pubId || !pubId.startsWith('pub-')) {
    return new Response('# Set NEXT_PUBLIC_ADSENSE_CLIENT_ID in Vercel env vars\n', {
      status: 200,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  return new Response(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0\n`, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
