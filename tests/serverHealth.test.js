const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

describe('SIGHTGUIDE web server static checks', () => {
  it('contains server entry point and web assets', () => {
    const root = path.resolve(__dirname, '..');
    assert.equal(fs.existsSync(path.join(root, 'server.js')), true);
    assert.equal(fs.existsSync(path.join(root, 'web', 'index.html')), true);
    assert.equal(fs.existsSync(path.join(root, 'web', 'styles.css')), true);
    assert.equal(fs.existsSync(path.join(root, 'web', 'app.js')), true);
  });
});
