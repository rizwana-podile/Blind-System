const http = require('http');
const fs = require('fs');
const path = require('path');

const DEFAULT_PORT = parseInt(process.env.PORT || '3000', 10);
const PUBLIC_DIR = path.resolve(__dirname, 'web');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf'
};

function resolveSafePath(rawUrl) {
  const parsedUrl = new URL(rawUrl || '/', 'http://localhost');
  let pathname;
  try {
    pathname = decodeURIComponent(parsedUrl.pathname);
  } catch {
    return { error: 400, message: 'Bad Request: malformed URL encoding' };
  }
  if (pathname.includes('\0')) {
    return { error: 400, message: 'Bad Request: invalid path' };
  }
  if (pathname === '/') pathname = '/index.html';

  const normalized = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  const resolved = path.resolve(PUBLIC_DIR, '.' + path.sep + normalized.replace(/^[\/\\]+/, ''));
  if (resolved !== PUBLIC_DIR && !resolved.startsWith(PUBLIC_DIR + path.sep)) {
    return { error: 403, message: 'Forbidden' };
  }
  return { targetPath: resolved };
}

function createServer() {
  return http.createServer((req, res) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');

    if (req.method === 'OPTIONS') {
      res.writeHead(204);
      res.end();
      return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    const result = resolveSafePath(req.url);
    if (result.error) {
      res.writeHead(result.error, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(result.message);
      return;
    }

    let targetPath = result.targetPath;

    fs.stat(targetPath, (err, stats) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }

      if (stats.isDirectory()) {
        targetPath = path.join(targetPath, 'index.html');
      }

      const ext = path.extname(targetPath).toLowerCase();
      const contentType = MIME_TYPES[ext] || 'application/octet-stream';

      fs.readFile(targetPath, (readErr, content) => {
        if (readErr) {
          const code = readErr.code === 'ENOENT' ? 404 : 500;
          res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(code === 404 ? '404 Not Found' : '500 Internal Server Error');
          return;
        }

        res.writeHead(200, {
          'Content-Type': contentType,
          'Content-Length': Buffer.byteLength(content),
          'Cache-Control': 'no-cache'
        });

        if (req.method === 'HEAD') {
          res.end();
        } else {
          res.end(content);
        }
      });
    });
  });
}

function start(port = DEFAULT_PORT) {
  const server = createServer();

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(`Port ${port} is in use, trying port ${port + 1}...`);
      start(port + 1);
    } else {
      console.error('Server error:', err);
    }
  });

  const shutdown = () => {
    server.close(() => process.exit(0));
  };
  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  server.listen(port, '0.0.0.0', () => {
    console.log(`\n==================================================`);
    console.log(`  SIGHTGUIDE Web Application is running!`);
    console.log(`  Local URL:    http://localhost:${port}`);
    console.log(`  Network URL:  http://127.0.0.1:${port}`);
    console.log(`==================================================\n`);
  });
  return server;
}

if (require.main === module) {
  start();
}

module.exports = { createServer, start, resolveSafePath };
