const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { escapeHtml } = require('../web/sanitize');

describe('SIGHTGUIDE HTML escaping utility', () => {
  it('escapes HTML tags and quotes to prevent DOM XSS', () => {
    assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
    assert.equal(escapeHtml(null), '');
  });
});
