# 0019 — Rebuild as a native Kotlin app, replacing Expo

**Status:** Accepted

## Context

Routinio was built with Expo and React Native. There are no plans for an
iOS version, so sharing code across platforms has no value here. The
features that matter most from now on are Android-specific: reminders that
stay scheduled, alarms that ring over the lock screen, a run timer that
stays correct while the phone is locked, and control over backup and system
bars. In Expo, alarms need third-party native modules or our own Kotlin code
behind a JavaScript bridge.

The app hasn't launched and existing routines don't need to be kept, so
switching now costs less than it will later.

## Decision

Rebuild the app in Kotlin, using Jetpack Compose and Material 3.

- **Location:** the Kotlin project lives in `kotlin/` in this repository and is
  merged to `main` one user story at a time. The Expo app stays beside it,
  unchanged, until the Kotlin app matches it. Then the Expo code is removed
  and the Kotlin project moves to the root.
- **State:** `ViewModel` and `StateFlow`. No dependency injection framework.
- **Storage:** one serialized document in Jetpack DataStore. Routines are few,
  and are always loaded and saved whole, so a database isn't needed.
- **Reminders and alarms:** scheduled directly with `AlarmManager`.
- **Expo app:** gets no new features or fixes, including the reminder, timer
  and backup problems found in December 2026. The Kotlin app is designed to
  avoid them.
- **Existing data:** routines saved by the Expo app are not imported.

## Consequences

- iOS and web are ruled out without another rewrite.
- Product decisions still apply: 0001 to 0004, 0006, 0007, 0009, 0010, 0012,
  and 0014 to 0018 where they describe behaviour rather than React code.
- 0005 (React state) and 0011 (shared React Native list) apply only to the
  Expo app, and are superseded when it is removed.
- 0008 ruled out true alarms because of Expo. That reason no longer applies,
  so alarms are now in scope. A separate record will cover how they work.
- 0013 (add-task screen commits on back) existed partly to avoid a React
  Native transition glitch, so it can be revisited.
- Google Play's restrictions on exact alarms and full-screen notifications
  still apply.
- Expo Go can no longer be used for testing. The app is tested from Android
  Studio or an installed build.
- `CLAUDE.md` and `README.md` describe the Expo app and must be rewritten
  when it is removed.
