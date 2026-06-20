/**
 * Shared layout constants for the routine detail and create-routine
 * screens (`app/routine/[id].tsx`, `app/routine/new.tsx`), which both
 * render a scrollable name/schedule/task-list page with a single
 * bottom-right FAB.
 */

/** Vertical breathing room left below the page's scrollable content, before the further reserve for the FAB. */
export const LIST_BOTTOM_BREATHING_ROOM = 24;

// Extra space reserved below the page's content, on top of
// `LIST_BOTTOM_BREATHING_ROOM`, so the FAB doesn't sit flush against the
// last task row once scrolled to the end. Deliberately less than the FAB's
// own footprint (size + margin) — a partial overlap reads fine, and a full
// clearance reserve was visibly more empty space than this needed.
export const FAB_CLEARANCE = 36;

/** The FAB's own margin from the screen edge. */
export const FAB_BOTTOM_MARGIN = 16;
