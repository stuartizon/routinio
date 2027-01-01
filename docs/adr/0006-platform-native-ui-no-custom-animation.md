# 0006 — Platform-native UI, no custom animation

**Status:** Superseded by [0025](0025-bold-material-look.md)

## Context

It's common for apps to differentiate visually with custom animations,
transitions, or branded UI chrome layered on top of the OS's defaults.

## Decision

Routinio follows Material Design and the platform's standard
components/transitions (via React Native Paper), and avoids custom or
"fancy" animations. The app should feel like a natural part of the OS, not
a branded experience layered on top of it.

## Consequences

- No animation libraries beyond what React Native/Reanimated provides for
  things already in use for a concrete need (e.g. drag-to-reorder via
  `react-native-draggable-flatlist` + `react-native-reanimated`).
- New UI work should default to standard Paper components and platform
  transitions rather than inventing custom ones, even when a custom
  treatment would look "nicer" in isolation.
- Keeps the app lightweight and consistent with platform accessibility and
  performance expectations.
