import { useRouter } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';
import { Appbar, Text, useTheme } from 'react-native-paper';

import { useNavigationBarColor } from '../hooks/useNavigationBarColor';

const TWEMOJI_LICENSE_URL = 'https://creativecommons.org/licenses/by/4.0/';

/**
 * About screen: app version, developer credit, and the Twemoji attribution
 * required by its CC BY 4.0 license (see
 * docs/adr/0007-task-icons-from-twemoji.md) — this is the credit, not just
 * a nice-to-have. Reached from the home screen's app bar info action.
 */
export default function About() {
  const paperTheme = useTheme();
  const router = useRouter();
  useNavigationBarColor(paperTheme.colors.background);

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.BackAction onPress={() => router.back()} rippleColor="transparent" />
        <Appbar.Content title="About" />
      </Appbar.Header>
      <View style={styles.content}>
        <Text variant="headlineMedium">Routinio</Text>
        <Text variant="bodyMedium" style={styles.version}>
          Version 1.0.0
        </Text>
        <Text variant="bodyMedium" style={styles.developer}>
          Developed by Stuart Izon
        </Text>
        <Text variant="titleMedium" style={styles.creditsHeading}>
          Credits
        </Text>
        <Text variant="bodyMedium">
          Task icons by Twemoji, licensed under{' '}
          <Text
            variant="bodyMedium"
            style={{ color: paperTheme.colors.primary }}
            accessibilityRole="link"
            onPress={() => Linking.openURL(TWEMOJI_LICENSE_URL)}
          >
            CC BY 4.0
          </Text>
          .
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  version: {
    marginTop: 4,
  },
  developer: {
    marginTop: 4,
  },
  creditsHeading: {
    marginTop: 24,
    marginBottom: 8,
  },
});
