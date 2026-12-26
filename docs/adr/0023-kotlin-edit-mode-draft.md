# 0023 — Kotlin edit mode: the draft belongs to the routine screen

**Status:** Accepted

## Context

Edit mode changes an unsaved copy of the routine
([0012](0012-routine-edit-mode-draft-session.md)). The Expo app kept that copy
in app-wide state, so every way of leaving the screen had to remember to clear
it. The new task screen also needs the copy, because a new task is one of the
unsaved changes ([0022](0022-new-task-saved-explicitly.md)).

## Decision

In the Kotlin app, `RoutineDraftViewModel` holds the draft. It belongs to the
routine screen's place in the navigation history, and screens opened on top of
it use the same one.

- The routine screen is in edit mode whenever there is a draft.
- The tick saves the draft and ends edit mode.
- Back leaves for the home list, as in the Expo app, and the draft goes with
  the screen.
- The add button is only shown in edit mode. A new task goes into the draft.
- The draft is part of the screen's saved state, so it survives Android closing
  the app in the background.

## Consequences

- An old draft can't reappear when a routine is opened again, without any code
  to clear it.
- New kinds of change, such as reordering or a schedule, go into the draft
  rather than straight to storage.
- Back drops unsaved changes without asking. Asking first is separate work.
