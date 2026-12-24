# 0013 — Add-task screen kept separate from edit-task; commits to the draft only on back

**Status:** Superseded by [0022](0022-new-task-saved-explicitly.md) in the Kotlin app

## Context

Editing an existing task (`app/routine/[id]/task/[taskId].tsx`) writes to
`draftRoutine` immediately via `updateDraftTask` on every keystroke, with
no separate save step — only the routine-level Save/Discard/Cancel dialog
in `[id].tsx` governs the whole edit session (see
[ADR 0012](0012-routine-edit-mode-draft-session.md)). The add-task screen
(`task/new.tsx`) didn't follow that pattern: it held its own local draft
and used a Save appbar action plus a "Discard changes?" dialog on back —
the only edit-mode interaction with its own confirmation step.

An attempt was made to remove that inconsistency by deleting `task/new.tsx`
entirely: the routine detail screen's FAB would call `addDraftTask`
immediately (creating the task in `draftRoutine` with default values) and
navigate straight to `task/[taskId].tsx` for it, so add and edit became the
same screen. This introduced a visible bug: the new, blank task flashed
into `[id].tsx`'s task list for a moment before the push transition covered
it. Mutating `draftRoutine` and navigating happen in the same render batch,
and `[id].tsx` is still the on-screen route at that moment — any change to
the list is visible before the new screen has slid over it. Deferring the
mutation to after `push()` (e.g. via `requestAnimationFrame`) doesn't fix
this either: the new screen also starts off-screen and slides into place,
so a mutation that happens shortly after mount is exposed on `[id].tsx`
for the same reason, just a few milliseconds later.

## Decision

`task/new.tsx` is restored as a separate route, but now shares almost all
of its implementation with `task/[taskId].tsx` via a new presentational
component, `components/TaskEditorScreen.tsx` — the appbar, back action,
icon/duration picker open state, and `TaskFields` wiring, parameterized by
field values/change-handlers and an `onBack` callback. The two routes
differ only in where field state lives and what `onBack` does:

- `task/[taskId].tsx`: fields persist to `draftRoutine` via `updateDraftTask`
  on every change (unchanged from before); `onBack` is just `router.back()`.
- `task/new.tsx`: fields are held in local component state only —
  `draftRoutine` is never touched while this screen has focus. `onBack`
  calls `addDraftTask` with the current field values (defaults if
  untouched) and then `router.back()`, unconditionally — no save action,
  no discard dialog.

This works because pop transitions are the mirror image of push
transitions: `[id].tsx` is already hidden underneath `task/new.tsx` while
it has focus, so mutating `draftRoutine` immediately before `back()`
updates a screen that isn't visible yet. It's only revealed once the pop
animation completes, by which point it already reflects the finished task.
There's no equivalent safe moment to mutate on the way in.

## Consequences

- Narrows [ADR 0012](0012-routine-edit-mode-draft-session.md)'s framing of
  "the add/edit-task screens... read/write `draftRoutine`" — add-task now
  only writes to it once, at the very end, not throughout.
- Two route files remain, but the bulk of their code (appbar, picker
  state, back handling, `TaskFields` wiring) lives once in
  `TaskEditorScreen`; each route file is now just the field state and
  persistence/back-behavior that's actually different between them.
- A newly-added task is committed to the draft as soon as you leave the
  add-task screen, even via the hardware back button — there is no way to
  add a task and then discard just that one task without discarding the
  whole routine edit session.
