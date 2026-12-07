const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');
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

describe('SIGHTGUIDE /healthz readiness endpoint', () => {
  it('returns 200 JSON health payload and rejects POST with 405', async () => {
    const server = createServer();
    const health = await invokeServer(server, 'GET', '/healthz');
    assert.equal(health.statusCode, 200);
    const parsed = JSON.parse(health.body);
    assert.equal(parsed.status, 'ok');
    assert.equal(parsed.service, 'sightguide-web');

    const postAttempt = await invokeServer(server, 'POST', '/healthz');
    assert.equal(postAttempt.statusCode, 405);
  });
});
