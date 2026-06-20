import AsyncStorage from '@react-native-async-storage/async-storage';

import { loadSettings, saveSettings } from './settings';

describe('storage/settings', () => {
  afterEach(async () => {
    await AsyncStorage.clear();
  });

  it('returns null when nothing has been saved', async () => {
    expect(await loadSettings()).toBeNull();
  });

  it('round-trips settings through AsyncStorage', async () => {
    await saveSettings({ theme: 'dark' });

    expect(await loadSettings()).toEqual({ theme: 'dark' });
  });

  it('persists under the @routinio/settings key', async () => {
    await saveSettings({ theme: 'light' });

    const json = await AsyncStorage.getItem('@routinio/settings');
    expect(JSON.parse(json as string)).toEqual({ theme: 'light' });
  });
});
