# 0012 — Routine edit mode: in-memory draft, explicit save

**Status:** Accepted

## Context

[ADR 0010](0010-routine-view-edit-split.md) describes the routine detail
screen's edit mode (rename, schedule editing, drag reorder, add/delete
task), but says nothing about *when* those changes are persisted — until
now, every one of them wrote to AsyncStorage immediately, the same instant
the user typed a character, dragged a row, or picked a task icon. That
matches the create-routine screen's "save instantly" feel for a brand new
routine, but it's the wrong default for editing an *existing* one: there
was no way to back out of a half-finished edit. Renaming a routine,
nudging its schedule, or reordering/adding/deleting tasks all stuck the
moment they happened, with no equivalent of the create-routine screen's
Discard.

## Decision

Edit mode now operates on a single in-memory draft rather than the
persisted routine directly. `useRoutines()`/`RoutinesContext` hold one
nullable `draftRoutine: Routine | null` — nullable and unkeyed because
only one routine can be in edit mode at a time app-wide:

- `beginRoutineDraft(id)` clones the persisted routine (including its
  tasks) into `draftRoutine` when the user enters edit mode.
- `renameDraftRoutine`, `updateDraftRoutineSchedule`, `moveDraftTask`,
  `addDraftTask`, `updateDraftTask`, and `deleteDraftTask` replace the
  former `renameRoutine`, `updateRoutineSchedule`, `moveTask`, `addTask`,
  `updateTask`, and `deleteTask` — same shapes, but they mutate only
  `draftRoutine` and never call `saveRoutines`.
- `saveRoutineDraft()` writes the (trimmed) draft into the persisted
  `routines` list in a single `saveRoutines()` call and clears the draft.
- `discardRoutineDraft()` clears the draft without persisting anything.

The add/edit-task screens (`app/routine/[id]/task/new.tsx`,
`app/routine/[id]/task/[taskId].tsx`) are only reachable from edit mode,
so they read/write `draftRoutine` instead of the persisted `routines` —
task add/edit/delete are part of the same draft as the routine's own
fields, so discarding the routine edit undoes those too, not just
rename/schedule/reorder.

The routine detail screen ([id].tsx) gains a Save action in the appbar
(commits the draft, returns to view mode) and a Cancel/Discard/Save
confirmation dialog on back, matching the create-routine screen's pattern
— but only shown when the draft actually differs from the original
(`utils/routineEquality.ts`); backing out of an edit session with no real
changes just returns to view mode silently.

This narrows part of [ADR 0010](0010-routine-view-edit-split.md): "Edits
to name/schedule are saved immediately ... there's no separate draft
state here like on the create-routine screen" no longer holds. The rest
of that decision (single route, in-place mode toggle) is unchanged.

## Consequences

- Six persisted mutators (`renameRoutine`, `updateRoutineSchedule`,
  `moveTask`, `addTask`, `updateTask`, `deleteTask`) are replaced by
  draft-scoped equivalents of the same shape; nothing else in the app used
  them, so no other call sites are affected.
- Other screens (e.g. the home screen) keep reading `routines` directly
  and never see an in-progress edit — only `[id].tsx` and the task screens
  consult `draftRoutine`.
- Notification scheduling (`hooks/useNotificationSync.ts`) already reacts
  to the persisted `routines` array, not individual mutator calls, so it
  continues to fire only once a draft is actually saved — no changes
  needed there.
- A routine being edited can no longer drift into a half-saved state if
  the user backs out mid-edit; the cost is one more piece of state
  (`draftRoutine`) and a dirty-check (`areRoutinesEqual`) to decide when
  the discard dialog is warranted.
