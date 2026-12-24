# 0001 — On-device only storage, no network

**Status:** Accepted, except that Android's own backup is now allowed (see [0020](0020-android-backup-allowed.md))

## Context

Routinio manages routines and tasks that are personal and often
time/location-sensitive (morning routines, evening routines). Many apps in
this space sync data to a backend for cross-device access or backup.

## Decision

All data is stored on-device only, via AsyncStorage
([`storage/routines.ts`](../../storage/routines.ts)). There is no network
call anywhere in the app, no account system, and no remote sync or backup.
This is a permanent product constraint, not a v1 limitation to be lifted
later.

## Consequences

- No cross-device sync, no cloud backup, no web/companion app sharing the
  same data — these are explicitly out of scope, not deferred.
- The app must remain fully usable with no network connection at all times;
  no feature may be gated on connectivity.
- Any future analytics/crash reporting (see
  [0004](0004-no-tracking-or-analytics.md)) must not become a backdoor for
  routine data to leave the device.
- Simplifies the threat model considerably: no auth, no API surface, no
  server to secure or maintain.
