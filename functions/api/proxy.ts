import { handleStreamProxy } from '../../shared/streamProxy';

export const onRequest = async (context: any) => {
  const request: Request = context.request;

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
        'Access-Control-Allow-Headers': '*',
      },
    });
  }

  return handleStreamProxy(request.url, request.headers, request.signal);
};
