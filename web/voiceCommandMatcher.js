(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SightGuideVoiceMatcher = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function normalizeUtterance(raw) {
    if (typeof raw !== 'string') return '';
    return raw
      .trim()
      .toLowerCase()
      .replace(/[.,!?;:'"()]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function matchVoiceCommand(transcript) {
    const text = normalizeUtterance(transcript);
    if (!text) {
      return { intent: 'UNKNOWN', confidence: 0, params: {} };
    }

    // Safety / SOS checks take top priority (cancel checked before trigger!)
    if (/\b(cancel|abort|stop)\s+(sos|emergency|alert)\b/.test(text)) {
      return { intent: 'SOS_CANCEL', confidence: 0.98, params: {} };
    }
    if (/\b(sos|emergency|help me)\b/.test(text)) {
      return { intent: 'SOS_TRIGGER', confidence: 0.98, params: {} };
    }
    if (/\bstop\s+sharing\s+location\b/.test(text)) {
      return { intent: 'LOCATION_SHARE_STOP', confidence: 0.95, params: {} };
    }
    if (/\bshare\s+my\s+location\b/.test(text)) {
      return { intent: 'LOCATION_SHARE_START', confidence: 0.95, params: {} };
    }

    // Navigation commands
    const navMatch = text.match(/^(?:navigate|take me|directions|walk|go)\s+to\s+(.+)$/);
    if (navMatch && navMatch[1].trim()) {
      return {
        intent: 'NAVIGATE_TO',
        confidence: 0.92,
        params: { destination: navMatch[1].trim() }
      };
    }
    if (/\bstop\s+navigation\b/.test(text)) {
      return { intent: 'NAVIGATE_STOP', confidence: 0.95, params: {} };
    }
    if (/\bwhere\s+am\s+i\b/.test(text)) {
      return { intent: 'LOCATE_ME', confidence: 0.95, params: {} };
    }
    if (/\b(what is|whats|what s)\s+my\s+direction\b/.test(text)) {
      return { intent: 'COMPASS_HEADING', confidence: 0.9, params: {} };
    }
    if (/\bhow\s+far\s+is\s+it\b/.test(text)) {
      return { intent: 'DISTANCE_REMAINING', confidence: 0.9, params: {} };
    }
    if (/\brepeat(\s+that)?\b/.test(text)) {
      return { intent: 'REPEAT_LAST', confidence: 0.92, params: {} };
    }

    // Reader & Camera
    if (/\b(read\s+this|read\s+document|read\s+the\s+sign)\b/.test(text)) {
      return { intent: 'READER_START', confidence: 0.9, params: {} };
    }
    if (/\b(pause|resume)\b/.test(text)) {
      return {
        intent: text.includes('pause') ? 'READER_PAUSE' : 'READER_RESUME',
        confidence: 0.88,
        params: {}
      };
    }
    if (/\bstop\s+reading\b/.test(text)) {
      return { intent: 'READER_STOP', confidence: 0.92, params: {} };
    }
    if (/\b(what is in front|describe|stairs)\b/.test(text)) {
      return { intent: 'DESCRIBE_SCENE', confidence: 0.88, params: {} };
    }

    const findObj = text.match(/^find\s+my\s+(.+)$/);
    if (findObj && findObj[1].trim()) {
      return {
        intent: 'FIND_OBJECT',
        confidence: 0.88,
        params: { target: findObj[1].trim() }
      };
    }

    const nearbyMatch = text.match(/^(?:find\s+nearest|nearest)\s+(.+)$/);
    if (nearbyMatch && nearbyMatch[1].trim()) {
      return {
        intent: 'NEARBY_CATEGORY',
        confidence: 0.88,
        params: { category: nearbyMatch[1].trim() }
      };
    }
    if (/\bwhat'?s\s+around\s+me\b|\bwhats\s+around\s+me\b/.test(text)) {
      return { intent: 'NEARBY_LIST', confidence: 0.9, params: {} };
    }

    return { intent: 'UNKNOWN', confidence: 0.1, params: { raw: text } };
  }

  return { normalizeUtterance, matchVoiceCommand };
});
