const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

function makeElement(attrs = {}) {
  const classes = new Set();
  return {
    attrs: { ...attrs },
    classList: {
      add: (c) => classes.add(c),
      remove: (c) => classes.delete(c),
      toggle: (c, force) => (force ? classes.add(c) : classes.delete(c)),
      contains: (c) => classes.has(c)
    },
    getAttribute: (k) => attrs[k] ?? null,
    setAttribute: (k, v) => {
      attrs[k] = String(v);
    }
  };
}

const tileNav = makeElement({ 'data-panel': 'panel-navigate', 'aria-selected': 'true' });
const tileCam = makeElement({ 'data-panel': 'panel-camera', 'aria-selected': 'false' });
const tabUser = makeElement({ 'aria-selected': 'true' });
const tabFam = makeElement({ 'aria-selected': 'false' });
const tabDual = makeElement({ 'aria-selected': 'false' });

global.window = { addEventListener: () => {} };
global.document = {
  body: { className: 'theme-dark layout-single', classList: { add: () => {} } },
  getElementById: (id) => {
    const map = {
      'tab-user': tabUser,
      'tab-family': tabFam,
      'tab-dual': tabDual
    };
    return map[id] || null;
  },
  querySelectorAll: (sel) => (sel === '.feat-tile' ? [tileNav, tileCam] : [])
};

const {
  switchUserSubpanel,
  setDashboardMode,
  drawDetectionToCanvas,
  state
} = require('../web/app.js');

test('web/index.html exposes complete tablist and dialog ARIA attributes', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'web', 'index.html'), 'utf8');
  assert.match(html, /id="tab-dual"[^>]*aria-controls="dashboards-grid"/);
  assert.match(html, /id="user-active-call-modal"[^>]*aria-labelledby="active-call-person"/);
  assert.match(html, /id="tile-navigate"[^>]*role="tab"[^>]*aria-selected="true"[^>]*aria-controls="panel-navigate"/);
  assert.match(html, /id="tile-camera"[^>]*role="tab"[^>]*aria-selected="false"[^>]*aria-controls="panel-camera"/);
});

test('switchUserSubpanel synchronizes aria-selected and clears camera loop when leaving camera', () => {
  switchUserSubpanel('panel-camera');
  assert.equal(tileCam.getAttribute('aria-selected'), 'true');
  assert.equal(tileNav.getAttribute('aria-selected'), 'false');
  assert.ok(state.cameraLoopInterval !== null);

  switchUserSubpanel('panel-navigate');
  assert.equal(tileNav.getAttribute('aria-selected'), 'true');
  assert.equal(tileCam.getAttribute('aria-selected'), 'false');
  assert.equal(state.cameraLoopInterval, null);
});

test('setDashboardMode synchronizes aria-selected across dashboard tabs', () => {
  setDashboardMode('dual');
  assert.equal(tabDual.getAttribute('aria-selected'), 'true');
  assert.equal(tabUser.getAttribute('aria-selected'), 'false');
  assert.equal(tabFam.getAttribute('aria-selected'), 'false');
});

test('drawDetectionToCanvas exits safely when canvas is missing or parentElement is absent', () => {
  assert.doesNotThrow(() => drawDetectionToCanvas(null));
});
