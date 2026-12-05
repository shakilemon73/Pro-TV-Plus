// Shared single-connection, sequential UA-rotation stream proxy.
// Compatible with Cloudflare Workers, Cloudflare Pages Functions, and Node.js Express.

export const PROXY_CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
  'Access-Control-Allow-Headers': '*',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Type, X-Stream-Format, X-Proxy-Profile',
};

const RETRYABLE_STATUSES = new Set([401, 403, 451, 502]);

const UA_PROFILES = [
  {
    name: 'vlc',
    userAgent: 'VLC/3.0.20 LibVLC/3.0.20',
    sendOriginReferer: false,
  },
  {
    name: 'tivimate',
    userAgent: 'TiviMate/4.7.0 (Linux; Android 12)',
    sendOriginReferer: false,
  },
  {
    name: 'chrome',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    sendOriginReferer: true,
  },
];

function resolveUrl(relative, base) {
  try {
    return new URL(relative, base).href;
  } catch {
    return relative;
  }
}

function safeOrigin(urlStr) {
  try {
    return new URL(urlStr).origin;
  } catch {
    return undefined;
  }
}

function isRawIpHost(urlStr) {
  try {
    const host = new URL(urlStr).hostname.replace(/^\[|\]$/g, '');
    return /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
  } catch {
    return false;
  }
}

function buildAttempts(targetOrigin, customUa, customRef) {
  const attempts = [];
  const trimmedUa = customUa ? String(customUa).trim() : '';
  const trimmedRef = customRef ? String(customRef).trim() : '';

  if (trimmedUa) {
    attempts.push({
      name: 'custom',
      userAgent: trimmedUa,
      referer: trimmedRef || undefined,
      origin: trimmedRef ? safeOrigin(trimmedRef) : undefined,
    });
  }

  for (const profile of UA_PROFILES) {
    if (trimmedUa && profile.userAgent === trimmedUa && !profile.sendOriginReferer) {
      continue;
    }
    attempts.push({
      name: profile.name,
      userAgent: profile.userAgent,
      referer: profile.sendOriginReferer ? trimmedRef || `${targetOrigin}/` : trimmedRef || undefined,
      origin: profile.sendOriginReferer ? targetOrigin : undefined,
    });
  }

  return attempts;
}

function defaultProxyUrlBuilder(proxyPrefix, absUrl, customUa, customRef) {
  const uaParam = customUa ? `&ua=${encodeURIComponent(customUa)}` : '';
  const refParam = customRef ? `&ref=${encodeURIComponent(customRef)}` : '';
  return `${proxyPrefix}?url=${encodeURIComponent(absUrl)}${uaParam}${refParam}`;
}

function rewritePlaylist(bodyText, baseUrl, proxyPrefix, customUa, customRef) {
  return bodyText
    .split(/\r?\n/)
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed) return line;

      if (trimmed.startsWith('#')) {
        if (trimmed.includes('URI=')) {
          return trimmed.replace(/URI="([^"]+)"/g, (_match, uri) => {
            const absUrl = resolveUrl(uri, baseUrl);
            return `URI="${defaultProxyUrlBuilder(proxyPrefix, absUrl, customUa, customRef)}"`;
          });
        }
        return line;
      }

      const absUrl = resolveUrl(trimmed, baseUrl);
      return defaultProxyUrlBuilder(proxyPrefix, absUrl, customUa, customRef);
    })
    .join('\n');
}

function inferBinaryMime(cleanPath, upstreamType) {
  if (cleanPath.endsWith('.flv') || upstreamType.includes('flv')) {
    return { contentType: 'video/x-flv', streamFormat: 'flv' };
  }
  if (cleanPath.endsWith('.mp4') || cleanPath.endsWith('.m4s')) {
    return { contentType: 'video/mp4', streamFormat: 'mp4' };
  }
  if (cleanPath.endsWith('.aac')) {
    return { contentType: 'audio/aac', streamFormat: 'aac' };
  }
  if (cleanPath.endsWith('.mp3')) {
    return { contentType: 'audio/mpeg', streamFormat: 'mp3' };
  }
  if (cleanPath.endsWith('.webm')) {
    return { contentType: 'video/webm', streamFormat: 'webm' };
  }
  if (cleanPath.endsWith('.ts') || upstreamType.includes('mp2t')) {
    return { contentType: 'video/mp2t', streamFormat: 'mpegts' };
  }
  return {
    contentType: upstreamType || 'application/octet-stream',
    streamFormat: 'binary',
  };
}

async function fetchWithTimeout(url, method, headers, callerSignal, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error('Upstream connection timeout')), timeoutMs);

  const onCallerAbort = () => controller.abort(callerSignal?.reason);
  if (callerSignal) {
    if (callerSignal.aborted) {
      clearTimeout(timer);
      controller.abort(callerSignal.reason);
    } else {
      callerSignal.addEventListener('abort', onCallerAbort, { once: true });
    }
  }

  try {
    return await fetch(url, {
      method: method === 'HEAD' ? 'HEAD' : 'GET',
      headers,
      redirect: 'follow',
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
    if (callerSignal) callerSignal.removeEventListener('abort', onCallerAbort);
  }
}

/**
 * Handles `/api/proxy` or standalone worker requests with sequential single-connection
 * UA rotation and zero-buffering passthrough for `.ts` / `.flv` / extensionless feeds.
 *
 * @param {object} params
 * @param {string} params.requestUrl
 * @param {string} [params.method]
 * @param {Headers} [params.callerHeaders]
 * @param {AbortSignal} [params.callerSignal]
 * @param {string} [params.proxyPrefix] - Prefix for rewritten M3U8 links (e.g. '/api/proxy' or 'https://worker.example.workers.dev/')
 * @returns {Promise<Response>}
 */
export async function handleStreamProxy({
  requestUrl,
  method = 'GET',
  callerHeaders,
  callerSignal,
  proxyPrefix = '/api/proxy',
}) {
  const parsedReqUrl = new URL(requestUrl, 'http://localhost');
  const targetUrl = parsedReqUrl.searchParams.get('url');
  const customUa = parsedReqUrl.searchParams.get('ua') || callerHeaders?.get('x-user-agent');
  const customRef = parsedReqUrl.searchParams.get('ref') || callerHeaders?.get('x-referer');

  if (!targetUrl) {
    return new Response('Missing url parameter', { status: 400, headers: PROXY_CORS_HEADERS });
  }

  let targetParsed;
  try {
    targetParsed = new URL(targetUrl);
    if (targetParsed.protocol !== 'http:' && targetParsed.protocol !== 'https:') {
      return new Response('Invalid protocol', { status: 400, headers: PROXY_CORS_HEADERS });
    }
  } catch {
    return new Response('Invalid url parameter', { status: 400, headers: PROXY_CORS_HEADERS });
  }

  const attempts = buildAttempts(targetParsed.origin, customUa, customRef);
  const rangeHeader = callerHeaders?.get('range');
  let activeResponse = null;
  let activeProfileName = 'vlc';
  let lastError = null;

  for (let i = 0; i < attempts.length; i++) {
    const attempt = attempts[i];
    const reqHeaders = {
      'User-Agent': attempt.userAgent,
      'Accept': '*/*',
      'Accept-Language': 'en-US,en;q=0.9',
      'Connection': 'keep-alive',
    };
    if (attempt.referer) reqHeaders['Referer'] = attempt.referer;
    if (attempt.origin) reqHeaders['Origin'] = attempt.origin;
    if (rangeHeader) reqHeaders['Range'] = rangeHeader;

    try {
      const resp = await fetchWithTimeout(targetUrl, method, reqHeaders, callerSignal);
      const cl = resp.headers.get('content-length');
      const isEmptyBody = method !== 'HEAD' && cl !== null && cl.trim() === '0';
      const shouldRetry = RETRYABLE_STATUSES.has(resp.status) || isEmptyBody;

      if (shouldRetry && i < attempts.length - 1) {
        await resp.body?.cancel().catch(() => {});
        continue;
      }

      activeResponse = resp;
      activeProfileName = attempt.name;
      break;
    } catch (err) {
      lastError = err;
      if (callerSignal?.aborted || i === attempts.length - 1) {
        break;
      }
    }
  }

  if (!activeResponse) {
    const msg = lastError instanceof Error ? lastError.message : 'Upstream connection failed';
    return new Response(`Proxy connection failed: ${msg}`, {
      status: 502,
      headers: PROXY_CORS_HEADERS,
    });
  }

  if (!activeResponse.ok && activeResponse.status !== 206) {
    let detail = '';
    if (activeResponse.status === 403) {
      detail = await activeResponse.text().catch(() => '');
    } else {
      await activeResponse.body?.cancel().catch(() => {});
    }
    const isCfIpBlock =
      isRawIpHost(activeResponse.url || targetUrl) ||
      /1003|direct ip/i.test(detail);
    const reasonHeaders = { ...PROXY_CORS_HEADERS };
    if (isCfIpBlock) {
      reasonHeaders['X-Proxy-Block'] = 'cloudflare-direct-ip';
    }
    const message = isCfIpBlock
      ? 'Upstream error 403: Cloudflare Workers/Pages blocks outbound connections to bare IP addresses (including 302 redirects to IPs). Use an HTTPS/domain host or a Node relay (server.js).'
      : `Upstream error: ${activeResponse.status} ${activeResponse.statusText}`;
    return new Response(message, {
      status: activeResponse.status,
      headers: reasonHeaders,
    });
  }

  const finalUrl = activeResponse.url || targetUrl;
  const cleanPath = finalUrl.split('?')[0].toLowerCase();
  const upstreamType = (activeResponse.headers.get('content-type') || '').toLowerCase();

  const isExplicitPlaylist =
    cleanPath.endsWith('.m3u8') ||
    cleanPath.endsWith('.m3u') ||
    upstreamType.includes('mpegurl') ||
    upstreamType.includes('vnd.apple.mpegurl');

  const isExplicitBinary =
    cleanPath.endsWith('.ts') ||
    cleanPath.endsWith('.m4s') ||
    cleanPath.endsWith('.mp4') ||
    cleanPath.endsWith('.aac') ||
    cleanPath.endsWith('.mp3') ||
    cleanPath.endsWith('.flv') ||
    cleanPath.endsWith('.webm') ||
    upstreamType.startsWith('video/') ||
    upstreamType.startsWith('audio/');

  if (isExplicitPlaylist && method !== 'HEAD') {
    const bodyText = await activeResponse.text();
    const rewritten = rewritePlaylist(bodyText, finalUrl, proxyPrefix, customUa, customRef);
    return new Response(rewritten, {
      status: 200,
      headers: {
        ...PROXY_CORS_HEADERS,
        'Content-Type': 'application/x-mpegURL',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'X-Stream-Format': 'hls',
        'X-Proxy-Profile': activeProfileName,
      },
    });
  }

  if (isExplicitBinary || !activeResponse.body || method === 'HEAD') {
    const { contentType, streamFormat } = inferBinaryMime(cleanPath, upstreamType);
    const outHeaders = new Headers(activeResponse.headers);
    for (const [k, v] of Object.entries(PROXY_CORS_HEADERS)) outHeaders.set(k, v);
    outHeaders.set('Content-Type', contentType);
    outHeaders.set('X-Stream-Format', streamFormat);
    outHeaders.set('X-Proxy-Profile', activeProfileName);
    outHeaders.delete('content-encoding');
    if (!outHeaders.get('Cache-Control')) {
      outHeaders.set('Cache-Control', 'public, max-age=10');
    }
    return new Response(activeResponse.body, {
      status: activeResponse.status,
      headers: outHeaders,
    });
  }

  // Extensionless / ambiguous stream URL (e.g. Xtream /live/user/pass/12345):
  // Peek ONLY the first chunk on this single connection to distinguish M3U8 vs raw MPEG-TS/FLV.
  const reader = activeResponse.body.getReader();
  let firstChunk;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value && value.byteLength > 0) {
        firstChunk = value;
        break;
      }
    }
  } catch (err) {
    await reader.cancel().catch(() => {});
    const msg = err instanceof Error ? err.message : 'Stream read error';
    return new Response(`Proxy stream failed: ${msg}`, {
      status: 502,
      headers: PROXY_CORS_HEADERS,
    });
  }

  if (!firstChunk) {
    return new Response('Upstream returned empty stream', {
      status: 502,
      headers: PROXY_CORS_HEADERS,
    });
  }

  const headText = new TextDecoder('utf-8', { fatal: false })
    .decode(firstChunk.subarray(0, 64))
    .trimStart();

  if (headText.startsWith('#EXTM3U') || headText.startsWith('#EXT-X-') || headText.startsWith('#EXTINF')) {
    const chunks = [firstChunk];
    let totalLen = firstChunk.byteLength;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        totalLen += value.byteLength;
      }
    }
    const merged = new Uint8Array(totalLen);
    let offset = 0;
    for (const c of chunks) {
      merged.set(c, offset);
      offset += c.byteLength;
    }
    const bodyText = new TextDecoder('utf-8', { fatal: false }).decode(merged);
    const rewritten = rewritePlaylist(bodyText, finalUrl, proxyPrefix, customUa, customRef);
    return new Response(rewritten, {
      status: 200,
      headers: {
        ...PROXY_CORS_HEADERS,
        'Content-Type': 'application/x-mpegURL',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'X-Stream-Format': 'hls',
        'X-Proxy-Profile': activeProfileName,
      },
    });
  }

  // Raw MPEG-TS (0x47 sync byte) or FLV ('FLV') stream — zero-copy passthrough
  let detectedContentType = upstreamType || 'video/mp2t';
  let detectedFormat = 'mpegts';
  if (firstChunk[0] === 0x47) {
    detectedContentType = 'video/mp2t';
    detectedFormat = 'mpegts';
  } else if (firstChunk[0] === 0x46 && firstChunk[1] === 0x4c && firstChunk[2] === 0x56) {
    detectedContentType = 'video/x-flv';
    detectedFormat = 'flv';
  }

  let sentFirst = false;
  const passthroughStream = new ReadableStream({
    async pull(controller) {
      if (!sentFirst) {
        sentFirst = true;
        controller.enqueue(firstChunk);
        return;
      }
      const { done, value } = await reader.read();
      if (done) {
        controller.close();
        return;
      }
      if (value) controller.enqueue(value);
    },
    cancel(reason) {
      return reader.cancel(reason);
    },
  });

  const outHeaders = new Headers(activeResponse.headers);
  for (const [k, v] of Object.entries(PROXY_CORS_HEADERS)) outHeaders.set(k, v);
  outHeaders.set('Content-Type', detectedContentType);
  outHeaders.set('Cache-Control', 'no-cache, no-store');
  outHeaders.set('X-Stream-Format', detectedFormat);
  outHeaders.set('X-Proxy-Profile', activeProfileName);
  outHeaders.delete('content-length');
  outHeaders.delete('content-encoding');

  return new Response(passthroughStream, {
    status: activeResponse.status,
    headers: outHeaders,
  });
}
