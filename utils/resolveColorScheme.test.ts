import { resolveColorScheme } from './resolveColorScheme';

describe('resolveColorScheme', () => {
  it('follows the system scheme when the preference is default', () => {
    expect(resolveColorScheme('default', 'dark')).toBe('dark');
    expect(resolveColorScheme('default', 'light')).toBe('light');
  });

  it('falls back to light when the preference is default and the system scheme is unknown', () => {
    expect(resolveColorScheme('default', null)).toBe('light');
  });

  it('overrides the system scheme when the preference is light or dark', () => {
    expect(resolveColorScheme('light', 'dark')).toBe('light');
    expect(resolveColorScheme('dark', 'light')).toBe('dark');
  });
});
