// Cloudflare Pages Function — /api/proxy
// Proxies HLS .m3u8 playlists (rewriting segment URLs) and binary .ts segments.
// Passes custom User-Agent and Referer headers per channel stream.

export const onRequest = async (context) => {
  const { request } = context;
  const url = new URL(request.url);
  const targetUrl = url.searchParams.get('url');
  const customUa = url.searchParams.get('ua') || request.headers.get('x-user-agent');
  const customRef = url.searchParams.get('ref') || request.headers.get('x-referer');

  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
    'Access-Control-Allow-Headers': '*',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  if (!targetUrl) {
    return new Response('Missing url parameter', { status: 400, headers: corsHeaders });
  }

  // Basic SSRF guard — only allow http/https
  let parsedTarget;
  try {
    parsedTarget = new URL(targetUrl);
    if (!['http:', 'https:'].includes(parsedTarget.protocol)) {
      return new Response('Invalid protocol', { status: 400, headers: corsHeaders });
    }
  } catch {
    return new Response('Invalid url parameter', { status: 400, headers: corsHeaders });
  }

  // Build upstream request headers mimicking real browser / custom channel player
  const activeUserAgent =
    customUa ||
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

  const upstreamHeaders = {
    'User-Agent': activeUserAgent,
    'Accept': 'application/x-mpegURL, application/vnd.apple.mpegurl, video/mp2t, */*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.9',
    'Accept-Encoding': 'gzip, deflate, br',
    'Referer': customRef || (parsedTarget.origin + '/'),
    'Origin': parsedTarget.origin,
    'Connection': 'keep-alive',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache',
  };

  // Forward Range header if present (needed for some .ts segment servers)
  const rangeHeader = request.headers.get('Range');
  if (rangeHeader) {
    upstreamHeaders['Range'] = rangeHeader;
  }

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers: upstreamHeaders,
      redirect: 'follow',
    });

    if (!upstream.ok && upstream.status !== 206) {
      return new Response(
        `Upstream error: ${upstream.status} ${upstream.statusText}`,
        { status: upstream.status, headers: corsHeaders }
      );
    }

    const contentType = upstream.headers.get('content-type') || '';
    const isPlaylist =
      targetUrl.includes('.m3u8') ||
      targetUrl.includes('.m3u') ||
      contentType.includes('mpegurl') ||
      contentType.includes('vnd.apple.mpegurl');

    const uaParam = customUa ? `&ua=${encodeURIComponent(customUa)}` : '';
    const refParam = customRef ? `&ref=${encodeURIComponent(customRef)}` : '';

    if (isPlaylist) {
      const body = await upstream.text();
      const baseUrl = targetUrl; // used to resolve relative segment URLs

      const rewritten = body
        .split(/\r?\n/)
        .map((line) => {
          const t = line.trim();
          if (!t) return line;

          if (t.startsWith('#')) {
            // Rewrite URI="..." inside EXT-X-KEY, EXT-X-MAP, EXT-X-MEDIA, etc.
            if (t.includes('URI=')) {
              return t.replace(/URI="([^"]+)"/g, (_, p1) => {
                try {
                  const abs = new URL(p1, baseUrl).href;
                  return `URI="/api/proxy?url=${encodeURIComponent(abs)}${uaParam}${refParam}"`;
                } catch {
                  return `URI="${p1}"`;
                }
              });
            }
            return line;
          }

          // Segment / child-playlist URL — could be relative or absolute
          try {
            const abs = new URL(t, baseUrl).href;
            return `/api/proxy?url=${encodeURIComponent(abs)}${uaParam}${refParam}`;
          } catch {
            return line;
          }
        })
        .join('\n');

      return new Response(rewritten, {
        headers: {
          'Content-Type': 'application/x-mpegURL',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          ...corsHeaders,
        },
      });
    }

    // Binary segment (.ts), audio (.aac/.mp4), or key (.key) — stream through
    const outHeaders = new Headers(corsHeaders);

    if (contentType) {
      outHeaders.set('Content-Type', contentType);
    } else if (targetUrl.includes('.ts')) {
      outHeaders.set('Content-Type', 'video/mp2t');
    } else if (targetUrl.includes('.aac')) {
      outHeaders.set('Content-Type', 'audio/aac');
    }

    // Forward Content-Length so HLS.js can track download progress
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) outHeaders.set('Content-Length', contentLength);

    const cacheControl = upstream.headers.get('cache-control');
    outHeaders.set('Cache-Control', cacheControl || 'public, max-age=10');

    return new Response(upstream.body, {
      status: upstream.status,
      headers: outHeaders,
    });
  } catch (err) {
    return new Response(`Proxy failed: ${err.message}`, {
      status: 502,
      headers: corsHeaders,
    });
  }
};
