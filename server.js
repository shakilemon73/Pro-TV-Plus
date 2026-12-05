import express from 'express';
import path from 'path';
import { Readable } from 'stream';
import { fileURLToPath } from 'url';
import { handleStreamProxy } from './shared/streamProxy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = parseInt(process.env.PORT || '5000', 10);

  // CORS middleware
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.header('Access-Control-Allow-Headers', '*');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
  });

  // ─── API ROUTES ──────────────────────────────────────────────────────────────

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

      const nodeStream = Readable.fromWeb(proxyRes.body);
      nodeStream.on('error', () => {
        if (!res.headersSent) res.status(502);
        res.end();
      });
      nodeStream.pipe(res);
    } catch (err) {
      if (!res.headersSent) res.status(500).send(`Proxy failed: ${err.message}`);
      else res.end();
    }
  });

  // Health check
  app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

  // App update info (cached 5 min)
  let cachedUpdate = null;
  let lastCache = 0;
  const CACHE_TTL = 5 * 60 * 1000;

  app.get('/api/app-update', async (req, res) => {
    const now = Date.now();
    if (cachedUpdate && now - lastCache < CACHE_TTL) return res.json(cachedUpdate);
    try {
      const r = await fetch('https://github.com/shakilemon73/my-m3u-playlist/raw/refs/heads/main/app-update.json');
      if (!r.ok) throw new Error(`GitHub ${r.status}`);
      const data = await r.json();
      cachedUpdate = data;
      lastCache = now;
      return res.json(data);
    } catch (err) {
      console.error('app-update fetch failed:', err.message);
      if (cachedUpdate) return res.json(cachedUpdate);
      return res.status(500).json({
        versionCode: 100, versionName: '1.0.0',
        apkUrl: 'https://github.com/shakilemon73/my-m3u-playlist/raw/refs/heads/main/releases/download/app-release.apk',
        changelog: '• Performance improvements\n• Stability fixes'
      });
    }
  });

  // APK download — redirect directly to Dropbox
  const DROPBOX_APK = 'https://www.dropbox.com/scl/fi/qpnkbk7mv0qqoe98xzjvr/Pro-TV-Plus.apk?rlkey=041bzkgs9eny4qcje1irbsbuq&st=s0d6pjp5&dl=1';
  app.get('/api/download-apk', (req, res) => {
    res.redirect(302, DROPBOX_APK);
  });

  // ─── STATIC FILES ─────────────────────────────────────────────────────────────
  app.use(express.static(path.join(__dirname, 'public')));

  // SPA fallback
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PRO TV PLUS server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Server failed to start:', err);
  process.exit(1);
});
