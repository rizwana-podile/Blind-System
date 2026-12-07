const test = require('node:test');
const assert = require('node:assert/strict');

global.window = { addEventListener: () => {} };
global.document = {
  getElementById: () => null,
  querySelectorAll: () => []
};

const {
  startSosCountdown,
  cancelSosCountdown,
  acknowledgeFamilySos,
  initiateOutgoingCall,
  initiateIncomingFamilyCall,
  answerIncomingCall,
  declineIncomingCall,
  endCurrentCall,
  state
} = require('../web/app.js');

test('acknowledgeFamilySos clears active SOS countdown interval and resets SOS state', () => {
  state.isSosActive = false;
  state.lastSosTriggerTime = 0;

  startSosCountdown();
  assert.equal(state.isSosActive, true);
  assert.ok(state.sosCountdownInterval !== null);

  acknowledgeFamilySos();
  assert.equal(state.isSosActive, false);
  assert.equal(state.sosCountdownInterval, null);
  assert.equal(state.sosAlarmInterval, null);

  // Cancel after acknowledgement should safely be a no-op
  assert.doesNotThrow(() => cancelSosCountdown());
});

test('call lifecycle guards null callers and clears intervals cleanly', () => {
  assert.doesNotThrow(() => initiateOutgoingCall(null));
  assert.doesNotThrow(() => initiateIncomingFamilyCall(null));
  assert.doesNotThrow(() => answerIncomingCall());
  assert.doesNotThrow(() => declineIncomingCall());
  assert.doesNotThrow(() => endCurrentCall());

  const lakshmi = state.familyMembers[0];
  initiateIncomingFamilyCall(lakshmi);
  assert.equal(state.incomingCall.isRinging, true);
  assert.ok(state.incomingCall.ringtoneInterval !== null);

  answerIncomingCall();
  assert.equal(state.incomingCall.isRinging, false);
  assert.equal(state.incomingCall.ringtoneInterval, null);
  assert.equal(state.activeCall.isInCall, true);
  assert.ok(state.activeCall.timerInterval !== null);

  endCurrentCall();
  assert.equal(state.activeCall.isInCall, false);
  assert.equal(state.activeCall.timerInterval, null);
  assert.equal(state.activeCall.otherParty, null);
});
