import { getDisplayIndex } from './dragReorder';

describe('getDisplayIndex', () => {
  it('returns the original index when the placeholder has not moved', () => {
    expect(getDisplayIndex(1, 0, 0)).toBe(1);
    expect(getDisplayIndex(2, 0, 0)).toBe(2);
  });

  it('shifts items up when the placeholder moves past them', () => {
    // Dragging the first item (index 0) down past index 1.
    expect(getDisplayIndex(1, 0, 1)).toBe(0);
    expect(getDisplayIndex(2, 0, 1)).toBe(2);
  });

  it('shifts items down when the placeholder moves up past them', () => {
    // Dragging the last item (index 2 of 3) up past index 1.
    expect(getDisplayIndex(1, 2, 1)).toBe(2);
    expect(getDisplayIndex(0, 2, 1)).toBe(0);
  });

  it('returns the placeholder index for the item being dragged', () => {
    expect(getDisplayIndex(0, 0, 2)).toBe(2);
  });
});
