const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const { createServer, resolvePort } = require('../server.js');

test('resolvePort validates port range [1, 65535] and falls back to 3000', () => {
  assert.equal(resolvePort('8080'), 8080);
  assert.equal(resolvePort(65535), 65535);
  assert.equal(resolvePort('0'), 3000);
  assert.equal(resolvePort('65536'), 3000);
  assert.equal(resolvePort('not-a-number'), 3000);
  assert.equal(resolvePort(undefined), 3000);
});

test('directory without index.html returns 404 instead of 500', async () => {
  const tmpDir = path.join(__dirname, '..', 'web', '__tmp_dir_test');
  fs.mkdirSync(tmpDir, { recursive: true });
  const server = createServer();

  try {
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();

    const status = await new Promise((resolve, reject) => {
      http.get(`http://127.0.0.1:${port}/__tmp_dir_test`, (res) => {
        res.resume();
        resolve(res.statusCode);
      }).on('error', reject);
    });

    assert.equal(status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
