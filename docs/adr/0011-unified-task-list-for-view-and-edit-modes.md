# 0011 — Unified task list for view and edit modes

**Status:** Accepted

## Context

[ADR 0010](0010-routine-view-edit-split.md) described the routine detail
screen's task list as two separate components depending on mode: a
read-only `FlatList` of `TaskRow`s in view mode, and a `DraggableFlatList`
of `TaskRow`s in edit mode, swapped via the screen's `mode` conditional
alongside everything else that differs between the two modes (FAB, schedule
editing, etc.).

That worked, but the task list was the one piece of UI that fully unmounted
and remounted on every view/edit toggle, even though the two `renderItem`
bodies were nearly identical. The cost of that showed up when polishing the
visual transition between modes: the drag handle used to occupy an
invisible placeholder in view mode so the icon/name/duration columns
wouldn't shift, and removing that placeholder (so view mode has no
leftover gap) meant the handle's appearance/disappearance and the
resulting column shift needed to animate smoothly instead of popping.
Because each mode mounted a brand-new set of `TaskRow` instances, there was
no continuous layout to animate between — Reanimated's `layout` transitions
only interpolate a component's own position across re-renders of the
*same* mounted instance, not across an unmount/remount into a different
component tree.

## Decision

`app/routine/[id].tsx` renders a single `DraggableFlatList` regardless of
mode. Its `renderItem` derives `const editable = mode === 'edit'` and only
wires `onPress`, `onDrag`, `onMoveUp`, and `onMoveDown` when `editable` is
true; `TaskRow`'s `editable` prop is set from the same flag.
`react-native-draggable-flatlist` only starts a drag when something calls
the `drag()` callback it hands to `renderItem`, so leaving that callback
unwired in view mode means dragging can never be initiated there —
behaviorally identical to the previous read-only `FlatList`.

Keeping the same `TaskRow` instances mounted across the view/edit toggle is
what lets `TaskRow` use ordinary Reanimated entering/exiting/`layout`
animations (handle fade via `FadeInLeft`/`FadeOutLeft`, content reflow via
a `layout` transition on its wrapping `Animated.View`) to animate the
transition, rather than faking a slide with a guessed pixel offset between
two unrelated mounts. This stays within
[ADR 0006](0006-platform-native-ui-no-custom-animation.md)'s bounds — it's
the same Reanimated dependency already justified for drag-reorder, applied
to a concrete, subtle transition rather than a new animation library or a
"branded" effect.

This supersedes only the part of [ADR 0010](0010-routine-view-edit-split.md)
describing the task list as two separate list components; the rest of that
decision (single route, in-place mode toggle) is unchanged.

## Consequences

- One `DraggableFlatList`/`renderItem` instead of a `FlatList` and a
  `DraggableFlatList` with near-duplicate `renderItem` bodies.
- `TaskRow` can rely on standard Reanimated `entering`/`exiting`/`layout`
  animations to smooth the view/edit transition, since the same row
  instances persist across it.
- Slightly less isolation between the two modes' list behavior — a bug in
  the `onDragBegin`/`onPlaceholderIndexChange`/`onDragEnd` wiring is now
  technically reachable from the same component tree in both modes;
  mitigated by `onDrag` only ever being passed down when `mode === 'edit'`,
  in one place.
