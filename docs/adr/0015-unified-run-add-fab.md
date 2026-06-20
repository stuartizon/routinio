# 0015 — Routine detail screen: one FAB for both run and add-task

**Status:** Accepted

## Context

[ADR 0010](0010-routine-view-edit-split.md) put the routine's run action in
view mode only, as an inline play chip next to the schedule summary, and
explicitly ruled out a FAB in view mode ("No FAB, no delete button") — the
add-task FAB was edit-mode only, since "running only makes sense once
you're done editing." That reasoning held while running required first
checking the task list, but it left the bottom-right corner of the screen
meaningful in one mode and empty in the other, and the run action sat in a
secondary position (inline, next to the schedule) rather than the
thumb-reachable spot a FAB occupies.

## Decision

The routine detail screen
([`app/routine/[id].tsx`](../../app/routine/%5Bid%5D.tsx)) now renders a
single `FAB` unconditionally, in both modes, in the same bottom-right
position:

- **View mode:** play icon, `accessibilityLabel="Start <routine name>"`,
  calls the same `handlePlayPress` the old inline chip called (snackbar
  prompt if the routine has no tasks, otherwise navigate to the run
  screen). The inline play chip that used to sit in the schedule row is
  removed — the FAB is now the only way to start a routine from this
  screen.
- **Edit mode:** unchanged — plus icon, `accessibilityLabel="Add task"`,
  calls `handleAddTask`.

It's the same `FAB` element across both modes (not two FABs, conditionally
rendered) so it's never unmounted when `mode` flips — only its `icon`,
`accessibilityLabel`, and `onPress` change. That's what lets Paper's `FAB`
cross-fade the icon (its default `animated` behavior) into the new one
instead of one FAB popping out of existence and another popping in.

A FAB being present in both modes also means `contentBottomPadding` (the
clearance reserved below the scrollable content so the FAB doesn't sit
flush against the last row) no longer needs a `mode === 'edit'` branch — the
clearance is now unconditional.

## Consequences

- Reverses ADR 0010's "no FAB in view mode" / "no play button in edit
  mode" call — the bottom-right corner is now always occupied by *some*
  FAB, and the run action moved from the schedule row into it.
- The `AccentChip` component (a `Pressable` styled for the square, icon-only
  chip use case) lost its only caller and was deleted, along with its test,
  rather than left unused.
- View mode's schedule row is now just `ScheduleSummary` on its own — no
  trailing action — making it purely informational, matching its read-only
  framing elsewhere in ADR 0010.
- The disabled-looking grey FAB (view mode, no tasks) uses `mode="flat"`
  instead of the default `elevated` — the old inline chip had no shadow to
  begin with, and the FAB's default shadow showed through as a stray grey
  square behind the muted fill/icon once the FAB itself turned grey.
