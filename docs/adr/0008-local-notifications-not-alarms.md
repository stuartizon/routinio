# 0008 — Local notifications, not true alarms, for reminders

**Status:** Accepted

## Context

Routines need a reminder mechanism so users are nudged to start them at
their scheduled time. Two options were considered: true clock-style alarms
(precise, attention-grabbing, but require ejecting from Expo's managed
workflow) and local notifications via `expo-notifications` (fit the
managed workflow, but are a less forceful nudge).

## Decision

Use local notifications (`expo-notifications`) as the only mechanism that
actually schedules anything today. Each routine has a per-routine
`notificationMode: 'manual' | 'notification' | 'alarm'` (see
[`types/routine.ts`](../../types/routine.ts), set via a selector on the
create/edit routine screens). Only `'notification'` mode schedules
anything — see
[`scheduleRoutineNotificationsAsync`](../../notifications/routineNotifications.ts);
`'alarm'` is a reserved mode for a future true-alarm capability and
currently behaves like `'manual'` (no notification scheduled). Content is
fixed: title is the routine name, body is "Start your routine now". The
routine's id travels in the notification's `data` payload, and
[`useNotificationTapRouting`](../../hooks/useNotificationTapRouting.ts)
(mounted once in `app/_layout.tsx`) reads it — via
`getLastNotificationResponseAsync` for a cold start and
`addNotificationResponseReceivedListener` while running — to route straight
to that routine's detail screen instead of the home screen. It clears any
screens already on the stack first (`router.dismissAll()`), so the routine
screen always lands directly on top of home — back navigation goes home
rather than to whatever screen happened to be open before the tap.

Permission is requested at app launch via `initNotificationsAsync()`
(inside [`useNotificationSync`](../../hooks/useNotificationSync.ts)). If
denied: a banner shows on the home screen, new routines default to
`'manual'` instead of `'notification'`, and any routine already set to
`'notification'`/`'alarm'` is reset to `'manual'`. The user can re-trigger
the permission prompt by switching a routine back to `'notification'` mode
while denied.

## Consequences

- True alarms remain out of scope unless `'alarm'` mode is actually
  implemented — that would require ejecting from the managed workflow, or
  finding an Expo-compatible alarm API.
- `expo-notifications` was removed from Expo Go in SDK 53, so any feature
  touching notifications requires a development build or EAS preview APK
  for testing — Expo Go cannot be used. Reboot-rescheduling additionally
  requires a standalone/EAS build, since `BOOT_COMPLETED` receivers don't
  run in dev builds.
- Because permission state can change outside the app (denied in system
  settings), routines must be kept consistent with actual permission state
  rather than trusting `notificationMode` alone — hence the reset-to-manual
  and re-prompt behavior above.
