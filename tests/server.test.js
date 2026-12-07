const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createServer, MIME_TYPES } = require('../server');
const { EventEmitter } = require('node:events');

function invokeServer(server, method, url) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.method = method;
    req.url = url;
    req.headers = { host: 'localhost' };
    const chunks = [];
    const headers = {};
    const res = new EventEmitter();
    res.statusCode = 200;
    res.setHeader = (k, v) => { headers[k.toLowerCase()] = v; };
    res.getHeader = (k) => headers[k.toLowerCase()];
    res.writeHead = (code, hdrs = {}) => {
      res.statusCode = code;
      for (const [k, v] of Object.entries(hdrs)) res.setHeader(k, v);
    };
    res.write = (c) => { chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(String(c))); };
    res.end = (c) => {
      if (c) res.write(c);
      resolve({
        statusCode: res.statusCode,
        headers,
        body: Buffer.concat(chunks).toString('utf8')
      });
    };
    server.emit('request', req, res);
  });
}

describe('SIGHTGUIDE static web server suite', () => {
  it('supports OPTIONS preflight with 204 and blocks non-GET/HEAD with 405', async () => {
    const server = createServer();
    const opt = await invokeServer(server, 'OPTIONS', '/');
    assert.equal(opt.statusCode, 204);

    const put = await invokeServer(server, 'PUT', '/');
    assert.equal(put.statusCode, 405);
  });

  it('serves static assets with accurate MIME types and returns 404 for missing files', async () => {
    const server = createServer();
    const css = await invokeServer(server, 'GET', '/styles.css');
    assert.equal(css.statusCode, 200);
    assert.equal(css.headers['content-type'], MIME_TYPES['.css']);

    const missing = await invokeServer(server, 'GET', '/non-existent-asset.xyz');
    assert.equal(missing.statusCode, 404);
  });
});
