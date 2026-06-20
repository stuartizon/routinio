# 0018 — Theme preference setting overrides the system default

**Status:** Accepted

## Context

[0017](0017-system-driven-dark-mode.md) made the app always follow the OS
light/dark setting, with no in-app override, specifically because building
one would require persisted preference state and a settings surface the
app didn't otherwise have a reason to build. Its own "Consequences"
section anticipated this changing: *"if one is added later for other
reasons, an explicit override could be layered on top of this default
without revisiting the theme split."*

The user wants the About screen turned into a proper Settings screen, and
the first setting on it is exactly that override — a per-user choice of
Default (follow system), Light, or Dark — which must persist across app
restarts. Once a settings surface and a persistence mechanism exist for
this, they're the natural place for any future, non-theme settings too.

## Decision

Add a generic settings store, mirroring the existing routines stack:
[`storage/settings.ts`](../../storage/settings.ts) (AsyncStorage key
`@routinio/settings`) → [`useSettings()`](../../hooks/useSettings.ts) →
[`SettingsContext`](../../contexts/SettingsContext.tsx). `Settings.theme`
(`'default' | 'light' | 'dark'`,
[types/settings.ts](../../types/settings.ts)) defaults to `'default'`,
preserving 0017's behavior for anyone who never touches the setting.

[`app/settings.tsx`](../../app/settings.tsx) (replacing `app/about.tsx`,
reached from the home screen's app bar) exposes the choice via a
`SegmentedButtons` control, with the former About content kept as a
section underneath it.

Resolving "preference + OS scheme → actual scheme" is centralized in one
place, [`useAppColorScheme()`](../../hooks/useAppColorScheme.ts) (backed by
the pure [`resolveColorScheme()`](../../utils/resolveColorScheme.ts)), used
both by `app/_layout.tsx` to pick the Paper theme and by
[`useNavigationBarColor()`](../../hooks/useNavigationBarColor.ts) for the
Android nav bar's icon contrast. The latter previously read React Native's
`useColorScheme()` directly for that decision; left alone, it would have
desynced from the override (nav bar background reflecting the resolved
theme, icon color contrast still reacting to the raw OS scheme — invisible
icons whenever the two disagree). The status bar style was changed from
`<StatusBar style="auto">` to an explicit style for the same reason.

Implementing "Default" surfaced a pre-existing, unrelated bug: `app.json`
still had `"userInterfaceStyle": "light"` from before dark mode existed.
That setting locks the app's OS-level appearance to light (via
`expo-system-ui`), which overrides whatever the system reports through
`useColorScheme()` — so "Default" could never actually follow the system,
regardless of any JS-side logic. Changed to `"automatic"`.

## Consequences

- Any future code that needs to know "is dark mode active" must call
  `useAppColorScheme()`, not RN's `useColorScheme()` — the latter ignores
  the override entirely.
- `app/settings.tsx` is now the place future settings get added; they
  follow the same `Settings`/`useSettings`/`SettingsContext` pattern rather
  than each inventing their own persistence.
- `app.json`'s `userInterfaceStyle` must stay `"automatic"` — setting it to
  `"light"`/`"dark"` again would silently break the "Default" option by
  locking the OS-reported scheme before any of this code runs.
