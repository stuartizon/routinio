# 0009 — Run screen: single route, in-place phase switching

**Status:** Accepted

## Context

Running a routine has two distinct phases — working through tasks
(running) and a summary once all tasks are done (complete). A common
pattern would be two separate routes (e.g. navigating from a "running"
screen to a "summary" screen), passing results through navigation params.

## Decision

Use a single route, [`app/routine/[id]/run.tsx`](../../app/routine/[id]/run.tsx),
that hosts both phases and switches between them in-place — no navigation
or param serialization between running and complete. All timer and session
state (current task, elapsed/remaining time, per-task results) lives in
[`hooks/useRoutineRunner.ts`](../../hooks/useRoutineRunner.ts).

Other decisions made alongside this one:

- **Timer**: counts down to 0, then counts up as overtime (shown in the
  theme's error color). The user must always manually press complete or
  skip to advance to the next task — no auto-advance.
- **Stop**: a top-left X opens a confirmation dialog ("Stop routine? Your
  progress will be lost") before navigating back; the system back button
  is handled the same way.
- **Progress**: a thin progress bar under the header, not "Task N of M"
  text.
- **Results**: each task resolves to a `TaskResult` —
  `{ outcome: 'completed', plannedSeconds, actualSeconds }` or
  `{ outcome: 'skipped', plannedSeconds, secondsElapsed }` — shown in the
  complete phase as an icon, name, Completed/Skipped chip, and actual vs.
  planned time (for completed tasks). No emoji on the complete screen, just
  a subtle Material success icon.

## Consequences

- Run state is disposable: backgrounding/killing the app mid-routine loses
  progress, since nothing is persisted to AsyncStorage during a run. This
  is consistent with [CLAUDE.md](../../CLAUDE.md)'s "no tracking/history"
  stance — a run is not a record, just a live session.
- Because there's one route, the entry point (`RoutineCard`'s play button)
  needs no result-handling logic — it just navigates in, and the screen
  manages its own lifecycle including the back/stop confirmation.
- Manual-advance-only means the timer reaching zero never silently skips a
  task; this trades convenience for the user staying in control of pacing.
