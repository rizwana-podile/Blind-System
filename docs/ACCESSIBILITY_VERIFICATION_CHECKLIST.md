# Accessibility Verification Checklist

## Web Platform (`web/`)
- Keyboard navigation reaches all interactive controls with visible `:focus-visible` and `forced-colors` outlines.
- Screen reader announcements use polite/assertive ARIA live regions without duplicate triggers.
- `prefers-reduced-motion` is respected for transitions and alerts.

## Android Modules (`core/`, `feature/`)
- Headings declare `accessibleHeading()` Compose semantics.
- Urgent hazards use `assertiveLiveRegion()`; routine updates use `politeLiveRegion()`.
- Haptic/earcon cues handle unavailable hardware gracefully without crashing.
