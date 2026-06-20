import { getTaskIcon } from './taskIcons';
import { SUGGESTED_TASK_CATEGORIES, SUGGESTED_TASKS } from './suggestedTasks';

describe('SUGGESTED_TASKS', () => {
  it('is not empty', () => {
    expect(SUGGESTED_TASKS.length).toBeGreaterThan(0);
  });

  it.each(SUGGESTED_TASKS)('"$name" has a non-empty name, a positive duration, and a category', (task) => {
    expect(task.name.trim()).not.toBe('');
    expect(task.durationSeconds).toBeGreaterThan(0);
    expect(task.category.trim()).not.toBe('');
  });

  it.each(SUGGESTED_TASKS)('"$name" references an icon that exists in the icon registry', (task) => {
    expect(getTaskIcon(task.icon)).toBeDefined();
  });

  it('has no duplicate task names', () => {
    const names = SUGGESTED_TASKS.map((task) => task.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe('SUGGESTED_TASK_CATEGORIES', () => {
  it('contains exactly the unique categories used by SUGGESTED_TASKS, in first-appearance order', () => {
    const expected = [...new Set(SUGGESTED_TASKS.map((task) => task.category))];
    expect(SUGGESTED_TASK_CATEGORIES).toEqual(expected);
  });
});
