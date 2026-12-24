# 0022 — A new task is added only when it's saved

**Status:** Accepted

## Context

In the Expo app, leaving the add-task screen always added the task, whichever
way you left (see [0013](0013-add-task-screen-kept-separate-commits-on-back.md)).
Part of the reason was a React Native transition glitch, which the Kotlin app
doesn't have. It also meant that opening the screen by mistake left an
unwanted "(Untitled task)" behind.

## Decision

In the Kotlin app, the new task screen has a save button, like the new routine
screen. Saving adds the task to the end of the routine. Going back adds
nothing.

Until routines have an edit mode, the add button is on the routine screen
itself and a saved task is stored straight away. Once edit mode exists
([0012](0012-routine-edit-mode-draft-session.md)), adding a task moves there and
becomes part of the unsaved changes.

## Consequences

- Replaces 0013 for the Kotlin app.
- Both "new" screens work the same way.
- Going back after typing a name loses it without asking. Asking first is part
  of the later work on unsaved changes.
