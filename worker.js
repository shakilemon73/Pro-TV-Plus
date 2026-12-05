// Standalone Cloudflare Worker — Stream Proxy
// Single-connection sequential UA-rotation proxy with HLS rewrite and raw MPEG-TS/FLV streaming.

import { handleStreamProxy, PROXY_CORS_HEADERS } from './shared/streamProxy.js';

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          ...PROXY_CORS_HEADERS,
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    const url = new URL(request.url);
    const workerPrefix = `${url.protocol}//${url.host}/`;

    return handleStreamProxy({
      requestUrl: request.url,
      method: request.method,
      callerHeaders: request.headers,
      callerSignal: request.signal,
      proxyPrefix: workerPrefix,
    });
  },
};
