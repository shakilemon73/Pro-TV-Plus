// Cloudflare Pages Function — /api/proxy
// Single-connection sequential UA-rotation proxy with HLS rewrite and raw MPEG-TS/FLV streaming.

import { handleStreamProxy, PROXY_CORS_HEADERS } from '../../shared/streamProxy.js';

export const onRequest = async (context) => {
  const { request } = context;

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: PROXY_CORS_HEADERS });
  }

  return handleStreamProxy({
    requestUrl: request.url,
    method: request.method,
    callerHeaders: request.headers,
    callerSignal: request.signal,
    proxyPrefix: '/api/proxy',
  });
};
