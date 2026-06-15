import { Keyboard, Pressable, StyleSheet, View } from 'react-native';
import { Chip, Portal, useTheme } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { formatTime } from '../utils/time';
import { FrequencyLabel } from './FrequencyLabel';
import { FrequencyPicker } from './FrequencyPicker';
import { TimePicker } from './TimePicker';

interface TimeFrequencyRowProps {
  time: string;
  frequency: number[];
  onChangeTime: (time: string) => void;
  onChangeFrequency: (frequency: number[]) => void;
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function TimeFrequencyRow({
  time,
  frequency,
  onChangeTime,
  onChangeFrequency,
  isOpen,
  onOpen,
  onClose,
}: TimeFrequencyRowProps) {
  const paperTheme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <>
      <Chip
        icon="alarm"
        accessibilityLabel="Edit alarm time and frequency"
        onPress={() => {
          Keyboard.dismiss();
          onOpen();
        }}
        style={{ backgroundColor: paperTheme.colors.primaryContainer }}
        textStyle={{ color: paperTheme.colors.onPrimaryContainer }}
      >
        {formatTime(time)} · <FrequencyLabel frequency={frequency} />
      </Chip>

      {isOpen && (
        <Portal>
          <View style={styles.overlay} accessibilityViewIsModal>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close time and frequency picker"
              onPress={onClose}
              style={[styles.scrim, { backgroundColor: paperTheme.colors.backdrop }]}
            />
            <View
              style={[
                styles.sheet,
                { backgroundColor: paperTheme.colors.surface, paddingBottom: insets.bottom },
              ]}
            >
              <View
                style={[styles.handle, { backgroundColor: paperTheme.colors.surfaceVariant }]}
                importantForAccessibility="no-hide-descendants"
              />
              <TimePicker time={time} onChange={onChangeTime} />
              <FrequencyPicker frequency={frequency} onChange={onChangeFrequency} />
            </View>
          </View>
        </Portal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'flex-end',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    paddingTop: 8,
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  handle: {
    width: 32,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginVertical: 8,
  },
});
