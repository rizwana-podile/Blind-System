const http = require('http');
const fs = require('fs');
const path = require('path');

function resolvePort(rawPort = process.env.PORT) {
  const parsed = Number.parseInt(String(rawPort ?? ''), 10);
  if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 65535) {
    return parsed;
  }
  return 3000;
}

const DEFAULT_PORT = resolvePort(process.env.PORT);
const PUBLIC_DIR = path.join(__dirname, 'web');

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

function createServer() {
  return http.createServer((req, res) => {
    // Enable basic CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');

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

    const parsedUrl = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(parsedUrl.pathname);
    if (pathname === '/') pathname = '/index.html';

    const safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
    let targetPath = path.join(PUBLIC_DIR, safePath);

    fs.stat(targetPath, (err, stats) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }

      const serveFile = (filePath) => {
        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        fs.readFile(filePath, (readErr, content) => {
          if (readErr) {
            const status = readErr.code === 'ENOENT' || readErr.code === 'ENOTDIR' ? 404 : 500;
            res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end(status === 404 ? '404 Not Found' : '500 Internal Server Error');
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
      };

      if (stats.isDirectory()) {
        targetPath = path.join(targetPath, 'index.html');
        fs.stat(targetPath, (idxErr, idxStats) => {
          if (idxErr || !idxStats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Not Found');
            return;
          }
          serveFile(targetPath);
        });
        return;
      }

      if (!stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('404 Not Found');
        return;
      }

      serveFile(targetPath);
    });
  });
}

function start(port = DEFAULT_PORT, retriesLeft = 20) {
  const safePort = resolvePort(port);
  const server = createServer();

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && retriesLeft > 0 && safePort < 65535) {
      console.log(`Port ${safePort} is in use, trying port ${safePort + 1}...`);
      start(safePort + 1, retriesLeft - 1);
    } else {
      console.error('Server error:', err);
    }
  });

  server.listen(safePort, '0.0.0.0', () => {
    console.log(`\n==================================================`);
    console.log(`  🦯 SIGHTGUIDE Web Application is running!`);
    console.log(`  Local URL:    http://localhost:${safePort}`);
    console.log(`  Network URL:  http://127.0.0.1:${safePort}`);
    console.log(`==================================================\n`);
  });

  return server;
}

if (require.main === module) {
  start();
}

module.exports = { createServer, start, resolvePort, MIME_TYPES };
