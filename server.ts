import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

// Helper to resolve relative URLs
function resolveUrl(relative: string, base: string): string {
  try {
    return new URL(relative, base).href;
  } catch (e) {
    return relative;
  }
}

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

  // HLS stream proxy to bypass browser Mixed-Content (HTTP on HTTPS) and CORS blocks
  app.get('/api/proxy', async (req, res) => {
    const targetUrl = req.query.url as string;
    const customUa = (req.query.ua as string) || (req.headers['x-user-agent'] as string);
    const customRef = (req.query.ref as string) || (req.headers['x-referer'] as string);

    if (!targetUrl) {
      return res.status(400).send('Missing url parameter');
    }

    try {
      const activeUserAgent =
        customUa ||
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36';

      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': activeUserAgent,
          'Referer': customRef || (new URL(targetUrl).origin + '/'),
          'Origin': new URL(targetUrl).origin,
          'Accept': 'application/x-mpegURL, application/vnd.apple.mpegurl, video/mp2t, */*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.9',
          'Accept-Encoding': 'gzip, deflate, br',
        }
      });

      if (!response.ok && response.status !== 206) {
        return res.status(response.status).send(`Failed to fetch target stream: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type') || '';
      const uaParam = customUa ? `&ua=${encodeURIComponent(customUa)}` : '';
      const refParam = customRef ? `&ref=${encodeURIComponent(customRef)}` : '';
      
      // If it's an M3U8 playlist, we rewrite relative URLs inside it to keep them proxied
      if (targetUrl.includes('.m3u8') || targetUrl.includes('.m3u') || contentType.includes('application/mpegurl') || contentType.includes('application/x-mpegurl') || contentType.includes('vnd.apple.mpegurl')) {
        const bodyText = await response.text();
        const lines = bodyText.split(/\r?\n/);
        
        const rewrittenLines = lines.map(line => {
          const trimmed = line.trim();
          if (!trimmed) return line;
          
          // Comment line
          if (trimmed.startsWith('#')) {
            // Check if there are URIs inside attributes, e.g. URI="something.m3u8"
            if (trimmed.includes('URI=')) {
              return trimmed.replace(/URI="([^"]+)"/g, (match, p1) => {
                const absUrl = resolveUrl(p1, targetUrl);
                return `URI="/api/proxy?url=${encodeURIComponent(absUrl)}${uaParam}${refParam}"`;
              });
            }
            return line;
          }
          
          // It's a stream URL line (either relative or absolute)
          const absoluteUrl = resolveUrl(trimmed, targetUrl);
          return `/api/proxy?url=${encodeURIComponent(absoluteUrl)}${uaParam}${refParam}`;
        });

        res.setHeader('Content-Type', 'application/x-mpegURL');
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        return res.send(rewrittenLines.join('\n'));
      } else {
        // It's a binary segment (like .ts chunk) or other media file - pipe it back
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        if (contentType) {
          res.setHeader('Content-Type', contentType);
        } else if (targetUrl.includes('.ts')) {
          res.setHeader('Content-Type', 'video/mp2t');
        } else if (targetUrl.includes('.aac')) {
          res.setHeader('Content-Type', 'audio/aac');
        }
        
        const cacheControl = response.headers.get('cache-control');
        if (cacheControl) {
          res.setHeader('Cache-Control', cacheControl);
        } else {
          res.setHeader('Cache-Control', 'public, max-age=10');
        }
        
        return res.send(buffer);
      }
    } catch (error: any) {
      console.error('Error proxying HLS stream:', error);
      return res.status(500).send(`Proxy connection failed: ${error.message}`);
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
