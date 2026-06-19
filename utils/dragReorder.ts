/**
 * Pure helper for computing list-reorder positions during a drag gesture.
 * Used by drag-to-reorder lists (routines on the home screen, tasks on the
 * routine detail screen) to preview the resulting order before the
 * underlying data is actually reordered on drop.
 */

/**
 * Returns the position an item currently at `index` would occupy if the
 * item at `from` were moved to `to` (the same semantics as
 * `array.splice(from, 1)` followed by `array.splice(to, 0, item)`).
 *
 * Used to preview where each row will land while a drag is in progress,
 * before the underlying data is reordered on drop.
 */
export function getDisplayIndex(index: number, from: number, to: number): number {
  if (index === from) {
    return to;
  }

  const withoutMoved = index < from ? index : index - 1;
  return withoutMoved < to ? withoutMoved : withoutMoved + 1;
}
