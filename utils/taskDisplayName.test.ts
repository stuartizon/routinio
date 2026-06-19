import { getTaskDisplayName } from './taskDisplayName';
import type { Task } from '../types/routine';

const baseTask: Task = { id: 'wake', name: 'Wake up', durationSeconds: 300, icon: 'alarm-clock' };

describe('getTaskDisplayName', () => {
  it('returns the task name when it is non-empty', () => {
    expect(getTaskDisplayName(baseTask)).toBe('Wake up');
  });

  it('returns "(Untitled task)" when the name is an empty string', () => {
    expect(getTaskDisplayName({ ...baseTask, name: '' })).toBe('(Untitled task)');
  });

  it('returns "(Untitled task)" when the name is only whitespace', () => {
    expect(getTaskDisplayName({ ...baseTask, name: '   ' })).toBe('(Untitled task)');
  });
});
