# 0017 — Dark mode follows the system setting, no in-app toggle

**Status:** Superseded by [0018](0018-theme-preference-override.md)

## Context

The app had only a single, light Material theme
([theme.ts](../../theme.ts)), applied unconditionally via `PaperProvider`.
Android has supported a system-wide light/dark setting since Android 10,
and an app that ignores it looks broken on a device set to dark mode (or
forces a jarring switch back to light every time it's opened).

The alternative to following the system setting would be an in-app
light/dark/system toggle exposed in some settings UI. That requires
persisted preference state and a settings surface the app doesn't
otherwise have a reason to build.

## Decision

Routinio always follows the OS color scheme; there is no in-app override.
[`app/_layout.tsx`](../../app/_layout.tsx) reads `useColorScheme()` from
React Native once at the root and picks `darkTheme` or `lightTheme`
(both exported from [theme.ts](../../theme.ts)) for `PaperProvider`. Every
screen already reads colors via Paper's `useTheme()` rather than importing
the theme module directly, so the switch propagates automatically with no
other call sites to change.

`darkTheme` overrides the brand (primary/secondary) colors on top of
`MD3DarkTheme`. `background`/`surface`/`surfaceVariant`/`elevation` are
also overridden, following the standard Material dark elevation overlay
scale (surfaces get progressively *lighter*, not darker, as elevation
increases) — `MD3DarkTheme`'s own defaults give `background` and `surface`
the identical color, which made cards on the home screen indistinguishable
from the page behind them.

`useNavigationBarColor` (Android system nav bar) and `<StatusBar
style="auto">` (status bar icons) independently read the same system color
scheme so they stay legible against the contrasting bar background in both
modes.

## Consequences

- No settings screen or persisted theme preference is needed for this; if
  one is added later for other reasons, an explicit override could be
  layered on top of this default without revisiting the theme split.
- Any new screen or component must read colors via Paper's `useTheme()`
  (or theme-derived props) rather than hardcoding hex values, or it will
  look wrong in one of the two modes.
- Manual verification needs checking both system appearance settings, not
  just the default light one.
