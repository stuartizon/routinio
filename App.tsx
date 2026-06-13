import { StatusBar } from 'expo-status-bar';
import { FlatList, StyleSheet, View } from 'react-native';
import { Appbar, PaperProvider, Text, useTheme } from 'react-native-paper';

import { RoutineCard } from './components/RoutineCard';
import { useRoutines } from './hooks/useRoutines';
import { theme } from './theme';

function HomeScreen() {
  const paperTheme = useTheme();
  const { routines, isLoading } = useRoutines();

  return (
    <View style={[styles.container, { backgroundColor: paperTheme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: paperTheme.colors.background }}>
        <Appbar.Content title="My Routines" />
      </Appbar.Header>
      {!isLoading && routines.length === 0 ? (
        <View style={styles.emptyState}>
          <Text variant="bodyLarge">No routines yet</Text>
        </View>
      ) : (
        <FlatList
          data={routines}
          keyExtractor={(routine) => routine.id}
          renderItem={({ item }) => <RoutineCard routine={item} />}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

export default function App() {
  return (
    <PaperProvider theme={theme}>
      <HomeScreen />
      <StatusBar style="auto" />
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    paddingTop: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
});
