require('react-native-gesture-handler/jestSetup');

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

// react-native-paper's icons load their font via expo-font, which needs a
// Metro-bundled asset registry that isn't available under Jest. Render a
// plain Text stub instead so icon-bearing components mount without errors.
jest.mock('@expo/vector-icons/MaterialCommunityIcons', () => {
  const { Text } = require('react-native');
  return {
    default: Text,
  };
});
