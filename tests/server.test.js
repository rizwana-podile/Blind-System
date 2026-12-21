const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { createServer, resolveSafePath } = require('../server');

describe('SIGHTGUIDE static server security', () => {
  it('returns 400 error object on malformed URL encoding instead of crashing', () => {
    const res = resolveSafePath('/%E0%A4%A');
    assert.equal(res.error, 400);
  });

  it('rejects null bytes and keeps traversal paths contained', () => {
    assert.equal(resolveSafePath('/index.html%00.png').error, 400);
    const resolved = resolveSafePath('/../../etc/passwd');
    assert.ok(resolved.targetPath.includes('web'));
  });

  it('serves security headers and 400 on malformed request path', async () => {
    const server = createServer();
    await new Promise((r) => server.listen(0, '127.0.0.1', r));
    const { port } = server.address();
    try {
      const status = await new Promise((resolve, reject) => {
        http.get(`http://127.0.0.1:${port}/%E0%A4%A`, (res) => {
          assert.equal(res.headers['x-content-type-options'], 'nosniff');
          assert.equal(res.headers['x-frame-options'], 'DENY');
          resolve(res.statusCode);
        }).on('error', reject);
      });
      assert.equal(status, 400);
    } finally {
      server.close();
    }
  });
});
