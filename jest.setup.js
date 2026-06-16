require('react-native-gesture-handler/jestSetup');

// react-native-paper's Portal system (PortalManager/PortalConsumer) uses class
// component setState inside componentDidUpdate. The test-renderer package bundles
// its own react-reconciler that doesn't inherit RNTL's IS_REACT_ACT_ENVIRONMENT
// flag, producing this false-positive on every Portal mount. All tests pass.
const originalConsoleError = console.error.bind(console);
console.error = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('not configured to support act(...)')) return;
  originalConsoleError(...args);
};

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// expo-haptics requires a native module that isn't available under Jest.
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  selectionAsync: jest.fn(),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy', Soft: 'soft', Rigid: 'rigid' },
}));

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
