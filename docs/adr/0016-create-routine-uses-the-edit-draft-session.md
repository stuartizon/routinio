# 0016 — Create-routine screen reuses the edit-mode draft session

**Status:** Accepted

## Context

Before this decision, `app/routine/new.tsx` was a separate, simpler flow:
local component state for name/time/frequency/notificationMode, an
explicit "Save routine"/"Discard" button pair, and an `addRoutine()`
mutator that appended a fully-formed routine straight into the persisted
list. It had no task list at all — a new routine always started with zero
tasks, and adding any required leaving to the routine detail screen's edit
mode first.

That made the create and edit flows diverge for no real reason: both need
a name field, a schedule row, and (once routines can be created with
tasks already in them) the same task list with add/edit/delete/reorder.
Maintaining two parallel implementations of that UI — one driven by local
state, one by `draftRoutine` — would have meant duplicating the task list,
its drag/accessible-reorder behavior, and its delete-confirmation dialog,
and keeping them in sync by hand.

## Decision

The create-routine screen now starts and operates on the same
`draftRoutine` draft session [ADR 0012](0012-routine-edit-mode-draft-session.md)
introduced for editing, rather than a separate local-state flow:

- `useRoutines()` gains `beginNewRoutineDraft()`, which seeds
  `draftRoutine` with a blank routine (empty name, default
  time/frequency, `notificationMode: 'notification'`, no tasks) and a
  freshly generated id — the create-routine counterpart to
  `beginRoutineDraft(id)`'s clone-an-existing-routine path.
- `saveRoutineDraft()` now appends the draft as a new routine when its id
  isn't already in `routines`, instead of only ever replacing a matching
  one. This is what let `addRoutine()` be deleted outright — saving a
  new-routine draft and saving an edited one are now the same call.
- `app/routine/new.tsx` calls `beginNewRoutineDraft()` once on mount and
  otherwise mirrors `[id].tsx`'s edit mode: a plain `TextInput` for the
  name, `TimeFrequencyRow` for the schedule, and the task list (now
  factored out as `components/RoutineTaskList.tsx`, shared with
  `[id].tsx`) with its own add-task FAB.
- The add/edit-task screens needed no changes — they already key off
  `draftRoutine?.id === id` from the route param, not whether that id is
  in the persisted `routines` list yet, so they work unmodified whether
  the draft has been saved or not.

Unlike edit mode, leaving the create-routine screen always shows the
Cancel/Discard/Save dialog on back, even with no changes made — there's no
"original routine" to diff the draft against via `areRoutinesEqual`, and
discarding an untouched new routine is exactly as final as discarding a
filled-in one (neither has ever been persisted).

## Consequences

- `addRoutine()` and its tests are gone; routine creation and editing now
  share one append-or-replace `saveRoutineDraft()`.
- A routine can now be created with tasks already added, reordered, or
  removed before the first save — previously this was only possible by
  saving an empty routine and then entering edit mode.
- `components/RoutineTaskList.tsx` is a new shared component (task count
  summary, list/empty-state, drag/accessible reorder); `[id].tsx` renders
  one instance of it unconditionally across its own view/edit toggle
  exactly as before, so [ADR 0011](0011-unified-task-list-for-view-and-edit-modes.md)'s
  shared-instance behavior across that toggle is unaffected — only the
  create-routine screen's separate instance is new.
- `constants/routineLayout.ts` is a new home for the FAB/list-clearance
  constants both screens need, previously defined only in `[id].tsx`.
