# Accessibility

## Accessibility Menu

The app includes a global accessibility menu available on every page.

Options:

- Increase text size
- Decrease text size
- High contrast mode
- Highlight links
- Reduce animations
- Reset settings

Settings are stored in `localStorage` under `mondial-accessibility-settings` and are applied through classes on `document.documentElement`.

## Keyboard Access

The accessibility button is a native button with `aria-label`, `aria-expanded`, and `aria-haspopup`.
Menu actions are native buttons and can be reached by keyboard navigation.

## Current Scope

This is an MVP accessibility layer. It does not replace a full accessibility audit, but it gives users direct controls for common visual and motion preferences.
