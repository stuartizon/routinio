import * as Haptics from 'expo-haptics';
import { useMemo, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { Chip, Searchbar, Text, useTheme } from 'react-native-paper';

import { TASK_ICONS, TASK_ICON_CATEGORIES, searchTaskIcons, type TaskIconOption } from '../constants/taskIcons';

const NUM_COLUMNS = 5;
const CELL_MARGIN = 4;
const LIST_HORIZONTAL_PADDING = 12;

interface IconPickerProps {
  selectedIconId: string;
  onSelect: (iconId: string) => void;
}

interface IconSection {
  title: string | null;
  data: TaskIconOption[][];
}

function chunk<T>(items: T[], size: number): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    rows.push(items.slice(i, i + size));
  }
  return rows;
}

/**
 * Full-screen icon browser for choosing a task's icon, used in the add/edit
 * task dialog. Shows a category chip strip + sectioned grid (from
 * `TASK_ICONS`/`TASK_ICON_CATEGORIES`) by default; typing in the search bar
 * switches to a single flat, untitled section of search results
 * (`searchTaskIcons`) and hides the chip strip. Icons are grouped into
 * fixed-width rows (`chunk`) rather than relying on `SectionList`/grid
 * column support, since `SectionList` only lays out one item per row.
 */
export function IconPicker({ selectedIconId, onSelect }: IconPickerProps) {
  const { width } = useWindowDimensions();
  const paperTheme = useTheme();
  const [query, setQuery] = useState('');
  const sectionListRef = useRef<SectionList<TaskIconOption[]>>(null);
  const chipScrollRef = useRef<ScrollView>(null);
  const chipLayouts = useRef<Map<string, { x: number; width: number }>>(new Map());
  const cellSize = (width - LIST_HORIZONTAL_PADDING * 2) / NUM_COLUMNS - CELL_MARGIN * 2;

  const handleCategoryPress = (category: string, sectionIndex: number) => {
    sectionListRef.current?.scrollToLocation({ sectionIndex, itemIndex: 0, animated: true, viewPosition: 0 });

    const layout = chipLayouts.current.get(category);
    if (layout && chipScrollRef.current) {
      chipScrollRef.current.scrollTo({ x: layout.x - LIST_HORIZONTAL_PADDING, animated: true });
    }
  };

  const sections: IconSection[] = useMemo(() => {
    if (query.trim()) {
      return [{ title: null, data: chunk(searchTaskIcons(query), NUM_COLUMNS) }];
    }
    return TASK_ICON_CATEGORIES.map((category) => ({
      title: category,
      data: chunk(
        TASK_ICONS.filter((icon) => icon.category === category),
        NUM_COLUMNS,
      ),
    }));
  }, [query]);

  return (
    <View style={styles.container}>
      <Searchbar placeholder="Search icons" value={query} onChangeText={setQuery} style={styles.search} />
      {!query.trim() && (
        <ScrollView
          ref={chipScrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.chipStrip}
          contentContainerStyle={styles.chipStripContent}
        >
          {TASK_ICON_CATEGORIES.map((category, index) => (
            <View
              key={category}
              onLayout={(e) => {
                chipLayouts.current.set(category, {
                  x: e.nativeEvent.layout.x,
                  width: e.nativeEvent.layout.width,
                });
              }}
            >
              <Chip
                accessibilityLabel={`Jump to ${category}`}
                onPress={() => handleCategoryPress(category, index)}
                style={{ backgroundColor: paperTheme.colors.secondaryContainer, height: 36 }}
                textStyle={{ color: paperTheme.colors.onSecondaryContainer, includeFontPadding: false }}
              >
                {category}
              </Chip>
            </View>
          ))}
        </ScrollView>
      )}
      <SectionList
        ref={sectionListRef}
        sections={sections}
        onScrollToIndexFailed={() => {}}
        keyExtractor={(row, index) => `${row.map((icon) => icon.id).join('-') || 'empty'}-${index}`}
        initialNumToRender={TASK_ICON_CATEGORIES.length * 2}
        renderSectionHeader={({ section }) =>
          section.title ? <Text variant="titleSmall" style={styles.sectionHeader}>{section.title}</Text> : null
        }
        renderItem={({ item: row }) => (
          <View style={styles.row}>
            {row.map((icon) => {
              const selected = icon.id === selectedIconId;
              return (
                <Pressable
                  key={icon.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${icon.label} icon`}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    Haptics.selectionAsync();
                    onSelect(icon.id);
                  }}
                  style={[styles.cell, { width: cellSize, height: cellSize }]}
                >
                  <Image source={icon.source} style={styles.cellImage} />
                </Pressable>
              );
            })}
          </View>
        )}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  search: {
    marginHorizontal: 16,
    marginBottom: 8,
  },
  list: {
    paddingHorizontal: LIST_HORIZONTAL_PADDING,
    paddingBottom: 24,
  },
  chipStrip: {
    flexGrow: 0,
    height: 48,
    marginBottom: 8,
  },
  chipStripContent: {
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  sectionHeader: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    alignItems: 'center',
    justifyContent: 'center',
    margin: CELL_MARGIN,
    borderRadius: 8,
  },
  cellImage: {
    width: 32,
    height: 32,
  },
});
