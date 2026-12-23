const test = require('node:test');
const assert = require('node:assert/strict');
const {
  haversineMeters,
  bearingDegrees,
  compassDirection,
  formatSpokenGuidance,
} = require('../web/routeEstimator');

test('haversineMeters validates coordinate bounds and computes accurate distance', () => {
  assert.throws(() => haversineMeters(95, 0, 10, 10), /Latitude/);
  assert.throws(() => haversineMeters(0, -185, 10, 10), /Longitude/);
  assert.equal(haversineMeters(37.7749, -122.4194, 37.7749, -122.4194), 0);

  const meters = haversineMeters(37.7749, -122.4194, 37.7759, -122.4194);
  assert.ok(meters >= 105 && meters <= 115);
});

test('compassDirection maps bearings to 8-point cardinal labels', () => {
  assert.equal(compassDirection(0), 'North');
  assert.equal(compassDirection(45), 'North-East');
  assert.equal(compassDirection(315), 'North-West');
  assert.equal(bearingDegrees(0, 0, 0, 1), 90);
});

test('formatSpokenGuidance formats accessible walking ETA string', () => {
  const g = formatSpokenGuidance(37.7749, -122.4194, 37.7765, -122.4175, 'CVS Pharmacy');
  assert.equal(g.direction, 'North-East');
  assert.match(g.spokenPrompt, /^CVS Pharmacy is \d+ meters North-East, approximately \d+ minutes? walking\.$/);
});
