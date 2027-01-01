# 0025 — A bold Material look, with flair mainly while running a routine

**Status:** Accepted, replaces [0006](0006-platform-native-ui-no-custom-animation.md)

## Context

[ADR 0006](0006-platform-native-ui-no-custom-animation.md) kept to standard
components and ruled out custom animation. The rebuilt app worked well but
looked bland. A routine is often run every day, so running one should feel
motivating, and the rest of the app should be a pleasure to open.

## Decision

- The app still feels like a native Android app. It's built from Material
  components, follows the system's light or dark theme, and uses the
  platform's own ways of getting around.
- Within that, it's bold: one blue, big headings, big rounded blocks on the
  home screen, and a labelled floating button that is the same on every
  screen that has one.
- Flair is welcome where it helps to motivate, which is mainly while running a
  routine: movement that shows time passing, and a reward for finishing. The
  screens for viewing and editing stay plain.
- Custom animation is allowed there, made with Compose's own animation tools.
  Each one has to mean something, and only one thing moves for attention at a
  time.

## Consequences

- No animation libraries or branded components. A standard Material component
  is still the first choice.
- Animations respect Android's setting to remove them, and nothing depends on
  seeing one.
- Every screen has to work with large text and in both themes, however bold it
  looks.
- A colour for each routine was considered and left out for now, as it would
  have to carry through to the routine and run screens.
