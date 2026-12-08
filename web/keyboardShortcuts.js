(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.SightGuideShortcuts = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const EDITABLE_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

  function isEditableElement(target) {
    if (!target || typeof target !== 'object') return false;
    const tag = typeof target.tagName === 'string' ? target.tagName.toUpperCase() : '';
    if (EDITABLE_TAGS.has(tag)) return true;
    return Boolean(target.isContentEditable);
  }

  function resolveKeyboardAction(event) {
    if (!event || typeof event !== 'object') return null;

    if (event.key === 'Escape') {
      return { action: 'DISMISS_MODAL_OR_CANCEL', announcement: 'Dialog closed' };
    }

    if (isEditableElement(event.target)) {
      return null;
    }

    if (event.altKey && !event.ctrlKey && !event.metaKey) {
      if (event.key === '1') return { action: 'SWITCH_TAB_USER', announcement: 'Switched to User Dashboard' };
      if (event.key === '2') return { action: 'SWITCH_TAB_FAMILY', announcement: 'Switched to Family Dashboard' };
      if (event.key === '3') return { action: 'SWITCH_TAB_DUAL', announcement: 'Switched to Dual View' };
      if (event.key === 'm' || event.key === 'M') return { action: 'TOGGLE_SPEECH', announcement: 'Voice audio toggled' };
      if (event.key === 'h' || event.key === 'H') return { action: 'TOGGLE_CONTRAST', announcement: 'Contrast theme toggled' };
    }

    if ((event.code === 'Space' || event.key === ' ') && !event.altKey && !event.ctrlKey && !event.metaKey) {
      return { action: 'VOICE_PTT_TRIGGER', announcement: 'Listening for voice command' };
    }

    return null;
  }

  function formatLiveAnnouncement(message, priority = 'polite') {
    const clean = typeof message === 'string' ? message.trim().replace(/\s+/g, ' ') : '';
    const level = priority === 'assertive' ? 'assertive' : 'polite';
    return { text: clean, ariaLive: level };
  }

  return { isEditableElement, resolveKeyboardAction, formatLiveAnnouncement };
});
