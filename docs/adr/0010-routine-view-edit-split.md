# 0010 — Routine view and edit as a single route, in-place mode toggle

**Status:** Accepted

> **Note (2026-06-19):** the task list shape described below (a read-only
> `FlatList` in view mode, a `DraggableFlatList` in edit mode) was later
> unified into a single `DraggableFlatList` for both modes — see
> [ADR 0011](0011-unified-task-list-for-view-and-edit-modes.md). The rest of
> this decision (single route, in-place mode toggle) is unchanged.
>
> **Note (2026-06-20):** the "No FAB, no delete button" call for view mode
> and "No play button" call for edit mode, below, were reversed — view mode
> now has a FAB too (it replaced the inline play chip), and it's the same
> `FAB` element edit mode's add-task FAB uses, just with a different
> icon/label/handler. See
> [ADR 0015](0015-unified-run-add-fab.md).

## Context

The routine detail screen used to mix two purposes: viewing a routine
(name, schedule, task list, play button) and editing it (rename, schedule
pickers, drag-reorder, add/delete task, delete routine). Viewing a routine
is the common case — checking what's in it before running it — while
editing it is comparatively rare. Keeping both in one screen meant the
view also carried editing-only affordances (drag handles, pencil icons, a
delete button) that add visual noise for the common case.

The first attempt at fixing this split the screen into two routes
(`app/routine/[id].tsx` for viewing, `app/routine/[id]/edit.tsx` for
editing). That worked, but it duplicated navigation plumbing this codebase
already has a documented answer for:
[ADR 0009](0009-run-screen-single-route-in-place-phases.md) chose a single
route with in-place phase switching for the run screen, specifically to
avoid passing state between closely related screens via navigation. The
view/edit split is the same shape of problem, so it should use the same
answer.

## Decision

`app/routine/[id].tsx` is a single route with a `mode: 'view' | 'edit'`
state, switched in-place:

- A pencil `Appbar.Action` (view mode) sets `mode` to `'edit'`. In edit
  mode the appbar shows an `Appbar.Content title="Edit routine"` instead.
- **View mode:** plain `Text` for the name, the read-only
  [`ScheduleSummary`](../../components/ScheduleSummary.tsx), a plain
  `FlatList` of `TaskRow`s with `editable={false}` (no drag handle), and
  the play button. No FAB, no delete button.
- **Edit mode:** `EditableTitle` for rename, `TimeFrequencyRow` for full
  schedule editing, a `DraggableFlatList` of `TaskRow`s (drag/accessible
  reorder), the add-task FAB, and the delete-routine button + dialog. No
  play button — running only makes sense once you're done editing, so
  it's left off entirely rather than disabled.
- Back navigation (`handleBack`, shared by the appbar back action and the
  hardware back listener) extends the screen's existing
  close-the-topmost-layer-first chain: delete dialog → time sheet →
  frequency sheet → name edit (commit/discard) → **exit edit mode back to
  view** → `router.back()` to the previous screen. Deleting the routine
  calls `router.back()` directly, since there's only one route to leave.

Two narrower decisions carried over from the first attempt:

- **Task-level editing stays reachable from both modes.** Tapping a task
  row navigates to that task's own edit screen in both view and edit mode
  — editing a single task's name/duration/icon isn't treated as part of
  editing the *routine's* structure. Whether task viewing and editing
  should themselves be split is a separate question, left for later.
- **Running is view-mode only**, as above.

`TaskRow`'s `editable` prop (added during the first attempt) is unaffected
by which approach is used — it's still the right way to express "no drag
handle" regardless of route structure, so it's kept as-is.

## Consequences

- One file, one component, with `mode`-gated branches for most of its
  content — closer in size to the original combined screen than the
  two-route split was, but without that screen's open-ended growth, since
  the branches are clearly delimited by `mode`.
- No `dismissTo`/cross-route bookkeeping for delete, no duplicated
  "routine not found" handling across two files — both were artifacts of
  the two-route approach that this avoids entirely.
- Tests for view and edit behavior live in one file
  (`app/routine/[id].test.tsx`), with an `enterEditMode()` helper used by
  any case that needs editing controls.
