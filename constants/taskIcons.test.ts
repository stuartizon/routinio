import { TASK_ICON_CATEGORIES, TASK_ICONS, getTaskIcon, searchTaskIcons } from './taskIcons';

describe('taskIcons', () => {
  it('has a unique id for every icon', () => {
    const ids = TASK_ICONS.map((icon) => icon.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has a resolvable image source for every icon', () => {
    for (const icon of TASK_ICONS) {
      expect(icon.source).toBeTruthy();
    }
  });

  describe('TASK_ICON_CATEGORIES', () => {
    it('lists every category used by TASK_ICONS exactly once', () => {
      const categoriesFromIcons = new Set(TASK_ICONS.map((icon) => icon.category));

      expect(new Set(TASK_ICON_CATEGORIES).size).toBe(TASK_ICON_CATEGORIES.length);
      expect(new Set(TASK_ICON_CATEGORIES)).toEqual(categoriesFromIcons);
    });
  });

  describe('getTaskIcon', () => {
    it('returns the icon for a known id', () => {
      expect(getTaskIcon('toothbrush')?.label).toBe('Toothbrush');
    });

    it('returns undefined for an unknown id', () => {
      expect(getTaskIcon('not-a-real-icon')).toBeUndefined();
    });
  });

  describe('searchTaskIcons', () => {
    it('returns every icon for an empty query', () => {
      expect(searchTaskIcons('')).toEqual(TASK_ICONS);
    });

    it('matches by label, case-insensitively', () => {
      const results = searchTaskIcons('toothBRUSH');

      expect(results.map((icon) => icon.id)).toContain('toothbrush');
    });

    it('matches by keyword', () => {
      const results = searchTaskIcons('teeth');

      expect(results.map((icon) => icon.id)).toContain('toothbrush');
    });

    it('matches by category', () => {
      const results = searchTaskIcons('hygiene');

      expect(results.map((icon) => icon.id)).toEqual(
        expect.arrayContaining(['toothbrush', 'shower', 'bathtub', 'soap', 'skincare']),
      );
    });

    it('returns an empty array when nothing matches', () => {
      expect(searchTaskIcons('xyzzy')).toEqual([]);
    });
  });
});
