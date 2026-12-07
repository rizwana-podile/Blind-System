const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const cssPath = path.join(__dirname, '..', 'web', 'styles.css');
const css = fs.readFileSync(cssPath, 'utf8');

test('web/styles.css has balanced braces', () => {
  let depth = 0;
  for (const ch of css) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    assert.ok(depth >= 0, 'Unexpected closing brace in styles.css');
  }
  assert.equal(depth, 0, 'Unclosed brace in styles.css');
});

test('web/styles.css preserves focus-visible outline on modal input and supports prefers-reduced-motion', () => {
  assert.doesNotMatch(css, /\.voice-modal-input:focus\s*\{\s*outline:\s*none/);
  assert.match(css, /\.voice-modal-input:focus-visible\s*\{[^}]*outline:\s*var\(--focus-ring\)/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
});
