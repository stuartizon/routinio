const { getDefaultConfig } = require('expo/metro-config');
const exclusionList = require('metro-config/private/defaults/exclusionList').default;

const config = getDefaultConfig(__dirname);

// expo-router treats every file under `app/` as a route and eagerly bundles
// it into the app (EXPO_ROUTER_IMPORT_MODE=sync on native). Co-located
// `*.test.tsx` files would otherwise be bundled too, pulling in
// `@testing-library/react-native`, which Metro can't resolve. Jest uses its
// own resolver, so excluding these from Metro doesn't affect `npm test`.
config.resolver.blockList = exclusionList([/\.test\.[jt]sx?$/]);

module.exports = config;
