import type { ComponentProps } from 'react';

import { fireEvent, render, screen } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';
import { StyleSheet } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { IconPicker } from './IconPicker';

const mockSelectionAsync = Haptics.selectionAsync as jest.Mock;

function renderPicker(props: Partial<ComponentProps<typeof IconPicker>> = {}) {
  return render(
    <PaperProvider>
      <IconPicker selectedIconId="toothbrush" onSelect={jest.fn()} {...props} />
    </PaperProvider>,
  );
}

describe('IconPicker', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('shows category headers and icons', async () => {
    await renderPicker();

    expect(screen.getAllByText('Hygiene')[0]).toBeOnTheScreen();
    expect(screen.getByLabelText('Toothbrush icon')).toBeOnTheScreen();
  });

  it('marks the currently selected icon as selected', async () => {
    await renderPicker({ selectedIconId: 'toothbrush' });

    expect(screen.getByLabelText('Toothbrush icon').props.accessibilityState).toMatchObject({ selected: true });
    expect(screen.getByLabelText('Shower icon').props.accessibilityState).toMatchObject({ selected: false });
  });

  it('calls onSelect with the icon id when an icon is pressed', async () => {
    const onSelect = jest.fn();
    await renderPicker({ onSelect });

    await fireEvent.press(screen.getByLabelText('Toothbrush icon'));

    expect(onSelect).toHaveBeenCalledWith('toothbrush');
  });

  it('triggers a selection haptic when an icon is pressed', async () => {
    await renderPicker();

    await fireEvent.press(screen.getByLabelText('Toothbrush icon'));

    expect(mockSelectionAsync).toHaveBeenCalledTimes(1);
  });

  describe('category chips', () => {
    it('shows a chip for each category when there is no search query', async () => {
      await renderPicker();

      expect(screen.getByLabelText('Jump to General')).toBeOnTheScreen();
      expect(screen.getByLabelText('Jump to Hygiene')).toBeOnTheScreen();
    });

    it('hides category chips when a search query is active', async () => {
      await renderPicker();

      await fireEvent.changeText(screen.getByPlaceholderText('Search icons'), 'teeth');

      expect(screen.queryByLabelText('Jump to Hygiene')).toBeNull();
    });

  });

  describe('search', () => {
    it('filters icons by search query and hides category headers', async () => {
      await renderPicker();

      await fireEvent.changeText(screen.getByPlaceholderText('Search icons'), 'teeth');

      expect(screen.getByLabelText('Toothbrush icon')).toBeOnTheScreen();
      expect(screen.queryByLabelText('Coffee icon')).toBeNull();
      expect(screen.queryByText('Hygiene')).toBeNull();
    });

    it('matches by category name', async () => {
      await renderPicker();

      await fireEvent.changeText(screen.getByPlaceholderText('Search icons'), 'chores');

      expect(screen.getByLabelText('Broom icon')).toBeOnTheScreen();
    });

    it('sizes a single search result the same as a cell in the full grid, instead of stretching to fill the row', async () => {
      await renderPicker();
      const fullGridCell = StyleSheet.flatten(screen.getByLabelText('Toothbrush icon').props.style);

      await fireEvent.changeText(screen.getByPlaceholderText('Search icons'), 'teeth');

      const searchResultCell = StyleSheet.flatten(screen.getByLabelText('Toothbrush icon').props.style);
      expect(searchResultCell.width).toBeGreaterThan(0);
      expect(searchResultCell.width).toEqual(fullGridCell.width);
      expect(searchResultCell.flex).toBeUndefined();
    });
  });
});
