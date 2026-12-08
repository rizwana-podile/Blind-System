const test = require('node:test');
const assert = require('node:assert/strict');
const {
  isEditableElement,
  resolveKeyboardAction,
  formatLiveAnnouncement,
} = require('../web/keyboardShortcuts');

test('isEditableElement detects form inputs and contentEditable elements', () => {
  assert.equal(isEditableElement({ tagName: 'input' }), true);
  assert.equal(isEditableElement({ tagName: 'TEXTAREA' }), true);
  assert.equal(isEditableElement({ tagName: 'DIV', isContentEditable: true }), true);
  assert.equal(isEditableElement({ tagName: 'BUTTON', isContentEditable: false }), false);
});

test('resolveKeyboardAction ignores Space inside inputs but allows Escape', () => {
  assert.equal(
    resolveKeyboardAction({ key: ' ', code: 'Space', target: { tagName: 'INPUT' } }),
    null
  );
  assert.deepEqual(
    resolveKeyboardAction({ key: 'Escape', target: { tagName: 'INPUT' } }),
    { action: 'DISMISS_MODAL_OR_CANCEL', announcement: 'Dialog closed' }
  );
});

test('resolveKeyboardAction maps Alt+1/2/3, Alt+M/H, and Spacebar on non-editable targets', () => {
  assert.equal(
    resolveKeyboardAction({ key: '2', altKey: true, target: { tagName: 'BODY' } }).action,
    'SWITCH_TAB_FAMILY'
  );
  assert.equal(
    resolveKeyboardAction({ key: 'M', altKey: true, target: { tagName: 'BODY' } }).action,
    'TOGGLE_SPEECH'
  );
  assert.equal(
    resolveKeyboardAction({ key: ' ', code: 'Space', target: { tagName: 'BODY' } }).action,
    'VOICE_PTT_TRIGGER'
  );
});

test('formatLiveAnnouncement normalizes whitespace and aria-live priority', () => {
  assert.deepEqual(formatLiveAnnouncement('  SOS   cancelled  ', 'assertive'), {
    text: 'SOS cancelled',
    ariaLive: 'assertive'
  });
  assert.deepEqual(formatLiveAnnouncement('  Ready ', 'unknown'), {
    text: 'Ready',
    ariaLive: 'polite'
  });
});
