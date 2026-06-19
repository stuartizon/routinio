# 0014 — Routine detail screen scrolls as a single page, not a bounded list-in-a-card

**Status:** Accepted

## Context

The routine detail screen's task list (`app/routine/[id].tsx`) used to be a
`DraggableFlatList` that scrolled independently inside a fixed-height
`Surface` "card", sized to whatever vertical space remained below the title
and schedule rows. Getting that card's height right turned into a series
of escalating fixes:

- Sized with `flex: 1`, the card always stretched to fill the remaining
  screen, leaving a large empty box below a short task list.
- Switching to measuring the list's actual content height (via
  `onContentSizeChange`) and capping it with `maxHeight` collapsed the list
  entirely — the inner `DraggableFlatList` also uses `flex: 1` to fill its
  parent, and a parent sized only by `maxHeight` gives that inner `flex: 1`
  nothing concrete to resolve against.
- Switching `maxHeight` for an explicit measured pixel `height` fixed that,
  but a list long enough to need scrolling still had a reserved scroll
  gap past its last row (for the add-task FAB to overlap, or to clear the
  system nav bar) that you could drag open even when nothing else justified
  it.
- Excluding that reserve from the sizing math fixed short lists, but a
  long, genuinely-scrolling list was still clipped by the card's bounded
  height at an arbitrary point with no relationship to row boundaries —
  visibly slicing through row text mid-row, with no rounded corner or other
  affordance to suggest there was more content below.

Each fix solved the symptom in front of it and surfaced the next. The
underlying problem was the combination itself: a card that needs to
shrink-wrap a short list, but also needs a hard-bounded, independently
scrolling viewport for a long one, with the FAB's clearance space treated
as scrollable content rather than a fixed margin.

## Decision

The whole screen — title, schedule row, summary divider, and the task
list — is one scrollable page (`NestableScrollContainer` from
`react-native-draggable-flatlist`), with the task list itself a
`NestableDraggableFlatList` rather than a self-scrolling
`DraggableFlatList`. The task list's `Surface` card no longer has any
height logic at all — it renders at its natural content height, same as
everything else on the page. If that's short, the page just doesn't
scroll. If it's long, the *whole page* scrolls past it, never an inner,
separately-clipped viewport.

This only swaps which `react-native-draggable-flatlist` component renders
the task list; it doesn't touch [ADR 0011](0011-unified-task-list-for-view-and-edit-modes.md)'s
decision that view and edit modes share one mounted list/`renderItem` —
that's still true of `NestableDraggableFlatList` as it was of
`DraggableFlatList`.

The add-task FAB remains an absolutely-positioned sibling of the scroll
container, not inside it, so it stays fixed on screen while the page
scrolls underneath. `contentBottomPadding` (breathing room, plus the FAB's
own footprint in edit mode) is a static value applied as the scroll
content's `paddingBottom` — it no longer needs to be measured or
subtracted back out anywhere, since there's no separate bounded area for
it to inflate.

This means the title and schedule row are no longer pinned while only the
task list scrolls — they scroll away with everything else. The appbar
itself (back/edit/delete/save actions) is unaffected and stays fixed, as
it's outside the scroll container entirely.

### Test environment workaround

`NestableScrollContainer`/`NestableDraggableFlatList` drive an auto-scroll
`useAnimatedReaction` against the project's `react-native-reanimated` test
mock that never settles under the test renderer, reliably crashing Jest
with an out-of-memory error from an infinite passive-effect loop. The
plain (non-nestable) `DraggableFlatList` default export, still used on the
home screen, isn't affected. `jest.setup.js` mocks just the two `Nestable*`
exports with stand-ins that render every row directly with a no-op `drag`
callback; existing tests exercise reordering only through the accessible
move-up/move-down actions, never the library's own drag callbacks, so this
doesn't reduce coverage.

## Consequences

- The task list's `Surface` needs no measurement, state, or height logic —
  it's a plain `Surface` wrapping a `NestableDraggableFlatList`, both sized
  to content.
- A long task list is never clipped mid-row; the rounded card always shows
  its real bottom edge, and the system back-button/appbar/FAB stay where
  Material guidance expects them.
- Scrolling down a long routine's task list now also scrolls the routine
  name and schedule out of view, with no persistent on-screen reminder of
  which routine is open (the appbar's own title is blank). Routines are
  expected to be short, glanceable lists of repeating tasks, so this is an
  accepted trade-off rather than something compensated for (e.g. with a
  collapsing appbar title), which would reintroduce custom layout
  complexity for a problem that's mostly theoretical here.
- `jest.setup.js` carries a `react-native-draggable-flatlist` mock for the
  `Nestable*` exports — a real fidelity gap (none of these tests drive a
  real native scroll/drag gesture through them), accepted because the
  existing accessibility-action-based reordering tests already don't
  exercise that path either way.
