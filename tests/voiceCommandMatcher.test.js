const test = require('node:test');
const assert = require('node:assert/strict');
const { normalizeUtterance, matchVoiceCommand } = require('../web/voiceCommandMatcher');

test('normalizeUtterance strips punctuation and collapses whitespace', () => {
  assert.equal(normalizeUtterance('  Navigate,  to  Central   Park! '), 'navigate to central park');
  assert.equal(normalizeUtterance(null), '');
});

test('matchVoiceCommand prioritizes SOS cancellation over SOS trigger', () => {
  assert.equal(matchVoiceCommand('Cancel SOS immediately!').intent, 'SOS_CANCEL');
  assert.equal(matchVoiceCommand('Emergency help!').intent, 'SOS_TRIGGER');
});

test('matchVoiceCommand extracts navigation destinations and nearby categories', () => {
  const nav = matchVoiceCommand('Navigate to Market Street Station');
  assert.equal(nav.intent, 'NAVIGATE_TO');
  assert.equal(nav.params.destination, 'market street station');

  const nearby = matchVoiceCommand('Find nearest pharmacy');
  assert.equal(nearby.intent, 'NEARBY_CATEGORY');
  assert.equal(nearby.params.category, 'pharmacy');

  const obj = matchVoiceCommand('Find my keys');
  assert.equal(obj.intent, 'FIND_OBJECT');
  assert.equal(obj.params.target, 'keys');
});

test('matchVoiceCommand returns UNKNOWN safely for unrecognized or empty inputs', () => {
  assert.equal(matchVoiceCommand('').intent, 'UNKNOWN');
  assert.equal(matchVoiceCommand('random gibberish words').intent, 'UNKNOWN');
});
