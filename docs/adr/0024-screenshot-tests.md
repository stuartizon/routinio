# 0024 — Screenshot tests with Roborazzi and committed pictures

**Status:** Accepted

## Context

Changes to how the app looks are easy to miss in code, and easy to make by
accident. Committing pictures of each screen only helps if someone remembers
to update them and look.

[Roborazzi](https://github.com/takahirom/roborazzi) (Apache 2.0) draws
screens inside Robolectric, which the tests already use, so it needs no
emulator. Google's Compose Preview Screenshot Testing is still in alpha.
Paparazzi draws screens its own way, outside Robolectric.

## Decision

- Commit an approved picture of each main screen in the light theme, the dark
  theme and with text at double size.
- `verifyRoborazziDebug` replaces `testDebugUnitTest` in the required
  `kotlin` check. It runs all the unit tests, and fails if a screen differs
  from its picture at all. There is no tolerance, as repeated runs draw the
  same pixels.
- A deliberate change is approved by committing new pictures in the same pull
  request. CI never commits them, so nothing is approved unseen.
- A comment on the pull request shows what changed, before and after.

## Consequences

- Every deliberate change to a screen also changes pictures, and so can an
  update to Compose, Material or Robolectric.
- The pictures must be recorded on x86-64 Linux, like CI. Other systems can
  draw slightly different pixels. `testDebugUnitTest` runs the same tests
  without comparing, so it works anywhere.
- When two open pull requests change the same screen, the second has to
  record its pictures again after the first merges.
- The pictures leave out Android's own bars and the keyboard, so trying a
  build on a phone still matters.
