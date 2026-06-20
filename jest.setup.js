require('react-native-gesture-handler/jestSetup');

// react-native-paper's Portal system (PortalManager/PortalConsumer) uses class
// component setState inside componentDidUpdate. The test-renderer package bundles
// its own react-reconciler that doesn't inherit RNTL's IS_REACT_ACT_ENVIRONMENT
// flag, producing this false-positive on every Portal mount. All tests pass.
const originalConsoleError = console.error.bind(console);
console.error = (...args) => {
  if (typeof args[0] !== 'string') { originalConsoleError(...args); return; }
  if (args[0].includes('not configured to support act(...)')) return;
  if (args[0].includes('overlapping act() calls')) return;
  if (args[0].includes('not wrapped in act(...)')) return;
  originalConsoleError(...args);
};

// react-native-draggable-flatlist uses the legacy JSX transform; suppress the
// performance warning it produces via test-renderer's bundled reconciler.
const originalConsoleWarn = console.warn.bind(console);
console.warn = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('outdated JSX transform')) return;
  originalConsoleWarn(...args);
};

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// `NestableScrollContainer`/`NestableDraggableFlatList` (used to embed a
// drag-reorderable list inside a page-level scroll) drive an auto-scroll
// `useAnimatedReaction` against the reanimated mock above that never settles
// under the test renderer — it OOMs in an infinite passive-effect loop with
// no real native scheduler to throttle it. The plain (non-nestable)
// `DraggableFlatList` default export isn't affected and is left untouched.
// Reordering is exercised in tests via the accessible move-up/move-down
// actions, never the library's own drag callbacks, so this stub — rendering
// every row directly with a no-op `drag` — doesn't lose any test coverage.
jest.mock('react-native-draggable-flatlist', () => {
  const actual = jest.requireActual('react-native-draggable-flatlist');
  const React = require('react');
  const { View } = require('react-native');

  function NestableScrollContainer({ children }) {
    return React.createElement(View, null, children);
  }

  function NestableDraggableFlatList({ data, keyExtractor, renderItem }) {
    return React.createElement(
      View,
      null,
      data.map((item, index) => React.createElement(
        React.Fragment,
        { key: keyExtractor(item, index) },
        renderItem({ item, getIndex: () => index, drag: () => {}, isActive: false }),
      )),
    );
  }

  // `__esModule` on the real module is non-enumerable, so `{ ...actual }`
  // drops it; without it, Babel's interop helper re-wraps this whole object
  // as a default export instead of treating `default` below as the
  // `DraggableFlatList` default export untouched by this mock.
  return { __esModule: true, ...actual, NestableScrollContainer, NestableDraggableFlatList };
});

jest.mock('expo-navigation-bar', () => ({
  setBackgroundColorAsync: jest.fn(),
  setButtonStyleAsync: jest.fn(),
}));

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

// expo-notifications requires native modules not available under Jest.
// AppState.addEventListener in the test environment doesn't return a subscription
// object; assign a proper mock so hooks that call subscription.remove() on
// unmount don't throw.
const { AppState } = require('react-native');
AppState.addEventListener = jest.fn().mockReturnValue({ remove: jest.fn() });

jest.mock('expo-notifications', () => ({
  setNotificationChannelAsync: jest.fn().mockResolvedValue(null),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  getPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  getAllScheduledNotificationsAsync: jest.fn().mockResolvedValue([]),
  scheduleNotificationAsync: jest.fn().mockResolvedValue('mock-notification-id'),
  cancelScheduledNotificationAsync: jest.fn().mockResolvedValue(undefined),
  cancelAllScheduledNotificationsAsync: jest.fn().mockResolvedValue(undefined),
  getLastNotificationResponseAsync: jest.fn().mockResolvedValue(null),
  addNotificationResponseReceivedListener: jest.fn().mockReturnValue({ remove: jest.fn() }),
  AndroidImportance: { HIGH: 5, MAX: 5, DEFAULT: 3, LOW: 2, MIN: 1, NONE: 0 },
  SchedulableTriggerInputTypes: {
    WEEKLY: 'weekly',
    CALENDAR: 'calendar',
    TIME_INTERVAL: 'timeInterval',
    DAILY: 'daily',
    DATE: 'date',
    YEARLY: 'yearly',
  },
}));
