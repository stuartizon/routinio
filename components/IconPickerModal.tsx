import { useMemo, useState } from 'react';
import { Image, Modal, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { Appbar, Searchbar, Text, useTheme } from 'react-native-paper';

import { TASK_ICONS, TASK_ICON_CATEGORIES, searchTaskIcons, type TaskIconOption } from '../constants/taskIcons';

const NUM_COLUMNS = 5;

interface IconPickerModalProps {
  visible: boolean;
  selectedIconId: string;
  onSelect: (iconId: string) => void;
  onDismiss: () => void;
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

export function IconPickerModal({ visible, selectedIconId, onSelect, onDismiss }: IconPickerModalProps) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');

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

  if (!visible) {
    return null;
  }

  return (
    <Modal animationType="slide" onRequestClose={onDismiss}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Appbar.Header style={{ backgroundColor: colors.background }}>
          <Appbar.Action icon="close" accessibilityLabel="Close icon picker" onPress={onDismiss} />
          <Appbar.Content title="Choose an icon" />
        </Appbar.Header>
        <Searchbar placeholder="Search icons" value={query} onChangeText={setQuery} style={styles.search} />
        <SectionList
          sections={sections}
          keyExtractor={(row, index) => `${row.map((icon) => icon.id).join('-') || 'empty'}-${index}`}
          initialNumToRender={TASK_ICON_CATEGORIES.length * 2}
          renderSectionHeader={({ section }) =>
            section.title ? (
              <Text variant="titleSmall" style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
                {section.title}
              </Text>
            ) : null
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
                    onPress={() => onSelect(icon.id)}
                    style={[styles.cell, selected && { backgroundColor: colors.secondaryContainer }]}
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
    </Modal>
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
    paddingHorizontal: 12,
    paddingBottom: 24,
  },
  sectionHeader: {
    paddingHorizontal: 4,
    paddingVertical: 8,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 4,
    borderRadius: 8,
  },
  cellImage: {
    width: 32,
    height: 32,
  },
});
