const test = require('node:test');
const assert = require('node:assert/strict');

// Minimal DOM global stub for Node test environment
global.window = { addEventListener: () => {} };
global.document = {
  getElementById: () => null,
  querySelectorAll: () => []
};

const {
  createSyntheticToneWavBuffer,
  deleteRecording,
  state
} = require('../web/app.js');

test('createSyntheticToneWavBuffer emits valid 16-bit mono PCM WAV header and length', () => {
  const buf = createSyntheticToneWavBuffer(480, 2);
  const view = new DataView(buf);
  const ascii = (offset, len) =>
    String.fromCharCode(...new Uint8Array(buf, offset, len));

  assert.equal(ascii(0, 4), 'RIFF');
  assert.equal(ascii(8, 4), 'WAVE');
  assert.equal(ascii(12, 4), 'fmt ');
  assert.equal(ascii(36, 4), 'data');
  assert.equal(view.getUint16(20, true), 1); // PCM
  assert.equal(view.getUint16(22, true), 1); // Mono
  assert.equal(view.getUint32(24, true), 22050); // Sample rate
  assert.equal(view.getUint16(34, true), 16); // Bits per sample
  assert.equal(buf.byteLength, 44 + 22050 * 2 * 2);
});

test('createSyntheticToneWavBuffer respects frequency parameter and clamps invalid values', () => {
  const lowBuf = new Int16Array(createSyntheticToneWavBuffer(220, 1), 44);
  const highBuf = new Int16Array(createSyntheticToneWavBuffer(880, 1), 44);
  assert.notDeepEqual(lowBuf.slice(0, 50), highBuf.slice(0, 50));

  const fallbackBuf = createSyntheticToneWavBuffer(-10, NaN);
  assert.equal(fallbackBuf.byteLength, 44 + 22050 * 3 * 2);
});

test('deleteRecording revokes unshared blob URLs and preserves family-shared blob URLs', () => {
  const revoked = [];
  const originalRevoke = global.URL.revokeObjectURL;
  global.URL.revokeObjectURL = (url) => revoked.push(url);

  try {
    state.recordings = [
      { id: 'rec-1', title: 'Private', audioUrl: 'blob:http://localhost/private-1' },
      { id: 'rec-2', title: 'Shared', audioUrl: 'blob:http://localhost/shared-2' }
    ];
    state.familyReceivedVoiceNotes = [
      { id: 'fvn-1', audioUrl: 'blob:http://localhost/shared-2' }
    ];

    deleteRecording('rec-1');
    assert.deepEqual(revoked, ['blob:http://localhost/private-1']);

    deleteRecording('rec-2');
    assert.deepEqual(revoked, ['blob:http://localhost/private-1']);
    assert.equal(state.recordings.length, 0);
  } finally {
    global.URL.revokeObjectURL = originalRevoke;
  }
});
