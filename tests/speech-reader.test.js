const test = require('node:test');
const assert = require('node:assert/strict');

const announcerEl = { textContent: '' };
const transcriptEl = { textContent: '' };

global.window = {
  addEventListener: () => {}
};
global.document = {
  getElementById: (id) => {
    if (id === 'live-announcer') return announcerEl;
    if (id === 'voice-transcript-content') return transcriptEl;
    return null;
  },
  querySelectorAll: () => []
};
global.SpeechSynthesisUtterance = class {
  constructor(text) {
    this.text = text;
    this.rate = 1;
    this.pitch = 1;
  }
};

const {
  speak,
  pauseReader,
  stopReader,
  cancelSpeech,
  state
} = require('../web/app.js');

test('cancelSpeech, pauseReader, and stopReader do not throw when speechSynthesis is absent', () => {
  delete global.window.speechSynthesis;
  assert.doesNotThrow(() => cancelSpeech());
  assert.doesNotThrow(() => pauseReader());
  assert.doesNotThrow(() => stopReader());
});

test('pauseReader pauses without cancelling active utterance and resumes when paused', () => {
  const calls = [];
  global.window.speechSynthesis = {
    speaking: true,
    paused: false,
    pause: () => {
      calls.push('pause');
      global.window.speechSynthesis.paused = true;
    },
    resume: () => {
      calls.push('resume');
      global.window.speechSynthesis.paused = false;
    },
    cancel: () => calls.push('cancel'),
    speak: () => calls.push('speak'),
    getVoices: () => []
  };

  pauseReader();
  assert.deepEqual(calls, ['pause']);
  assert.equal(announcerEl.textContent, 'Paused document reading.');

  pauseReader();
  assert.deepEqual(calls, ['pause', 'resume']);
  assert.equal(announcerEl.textContent, 'Resumed document reading.');
});

test('speak clamps speechRate and speechPitch to Web Speech API safe bounds [0.5, 2.0]', () => {
  let spokenUtterance = null;
  global.window.speechSynthesis = {
    cancel: () => {},
    getVoices: () => [],
    speak: (u) => {
      spokenUtterance = u;
    }
  };

  state.isAudioEnabled = true;
  state.speechRate = 5.0;
  state.speechPitch = 0.1;
  speak('Testing clamped speech');

  assert.equal(spokenUtterance.rate, 2.0);
  assert.equal(spokenUtterance.pitch, 0.5);
});
