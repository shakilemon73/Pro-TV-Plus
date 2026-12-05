import express from 'express';
import path from 'path';
import { Readable } from 'stream';
import { createServer as createViteServer } from 'vite';
import { handleStreamProxy } from './shared/streamProxy.js';

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '5000', 10);

  // Middleware for CORS
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.header('Access-Control-Allow-Headers', '*');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });

  // Stream proxy (HLS + continuous MPEG-TS/FLV) with sequential single-connection UA rotation
  app.get('/api/proxy', async (req, res) => {
    const controller = new AbortController();
    res.on('close', () => {
      if (!res.writableEnded) controller.abort();
    });

    try {
      const callerHeaders = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') callerHeaders.set(key, value);
      }

      const fullUrl = `${req.protocol}://${req.get('host') || 'localhost'}${req.originalUrl}`;
      const proxyRes = await handleStreamProxy({
        requestUrl: fullUrl,
        method: req.method,
        callerHeaders,
        callerSignal: controller.signal,
        proxyPrefix: '/api/proxy',
      });

      res.status(proxyRes.status);
      proxyRes.headers.forEach((value, key) => {
        if (key.toLowerCase() !== 'transfer-encoding') res.setHeader(key, value);
      });
      if (!proxyRes.body) return res.end();

      const nodeStream = Readable.fromWeb(proxyRes.body as any);
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(502);
        res.end();
      });
      nodeStream.pipe(res);
    } catch (error: any) {
      if (!res.headersSent) {
        res.status(500).send(`Proxy connection failed: ${error?.message || 'Unknown error'}`);
      } else {
        res.end();
      }
    }
  });

  // Standard API health endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // App updates JSON server-side proxy cache (5 minutes)
  let cachedUpdateData: any = null;
  let lastCacheTime = 0;
  const CACHE_DURATION_MS = 5 * 60 * 1000; // 5 minutes

  app.get('/api/app-update', async (req, res) => {
    const now = Date.now();
    if (cachedUpdateData && (now - lastCacheTime < CACHE_DURATION_MS)) {
      return res.json(cachedUpdateData);
    }

    try {
      const response = await fetch('https://github.com/shakilemon73/my-m3u-playlist/raw/refs/heads/main/app-update.json');
      if (!response.ok) {
        throw new Error(`GitHub returned status ${response.status}`);
      }
      const data = await response.json();
      cachedUpdateData = data;
      lastCacheTime = now;
      return res.json(data);
    } catch (error: any) {
      console.error('Failed to fetch app-update.json from GitHub:', error);
      // Serve stale cache as fallback if available, otherwise return error
      if (cachedUpdateData) {
        return res.json(cachedUpdateData);
      }
      return res.status(500).json({ 
        error: 'Failed to fetch update metadata', 
        message: error.message,
        // Fallback placeholders
        versionCode: 100,
        versionName: '1.0.0',
        apkUrl: 'https://github.com/shakilemon73/my-m3u-playlist/raw/refs/heads/main/releases/download/app-release.apk',
        changelog: '• Performance improvements\n• Stability fixes'
      });
    }
  });

  // Proxy download route to prevent cross-origin blocks and trigger native download
  app.get('/api/download-apk', async (req, res) => {
    const targetUrl = (req.query.url as string) || (cachedUpdateData?.apkUrl) || 'https://github.com/shakilemon73/my-m3u-playlist/raw/refs/heads/main/releases/download/app-release.apk';
    
    try {
      console.log(`Proxying APK download from: ${targetUrl}`);
      const response = await fetch(targetUrl);
      if (!response.ok) {
        throw new Error(`GitHub returned status ${response.status}`);
      }
      
      const buffer = await response.arrayBuffer();
      
      res.setHeader('Content-Type', 'application/vnd.android.package-archive');
      res.setHeader('Content-Disposition', 'attachment; filename="app-release.apk"');
      res.setHeader('Content-Length', buffer.byteLength.toString());
      
      return res.send(Buffer.from(buffer));
    } catch (error: any) {
      console.error('Failed to proxy APK download:', error);
      // Graceful fallback: redirect user directly to GitHub URL
      return res.redirect(targetUrl);
    }
  });

  // Integrate Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
    console.log('Vite development middleware mounted.');
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start full-stack server:', err);
});
