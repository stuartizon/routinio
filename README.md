# Routinio

Minimal Android app for managing **routines** — named groups of repeating
tasks, such as a morning or evening routine. Built with React Native and
Material Design.

This is not a general-purpose todo app: no one-off tasks, no tracking or
completion history, and no internet connectivity — all data stays on the
device. The app is free, with no subscriptions or feature gating, and may
have a one-time download price in future.

## Stack

- [Expo](https://expo.dev) — React Native toolchain
- TypeScript
- Android only for now (Material Design)
- [expo-router](https://docs.expo.dev/router/introduction/) — file-based navigation
- [React Native Paper](https://callstack.github.io/react-native-paper/) — Material components
- `@react-native-async-storage/async-storage` — on-device persistence
- `react-native-draggable-flatlist` (with `react-native-reanimated` and
  `react-native-gesture-handler`) — drag-to-reorder routines

## Commands

| Command            | Action                          |
| :----------------- | :------------------------------ |
| `npm install`      | Install dependencies            |
| `npm start`        | Start Expo dev server           |
| `npm run android`  | Open on Android device/emulator |
| `npm test`         | Run unit tests                  |
| `npm run lint`     | Run ESLint                       |

## Expo Go

This project targets **Expo SDK 54** so it works with the Expo Go app from the Play Store. New projects scaffolded with `create-expo-app` default to SDK 56, which requires installing a separate Expo Go build from [expo.dev/go](https://expo.dev/go) (not available on the Play Store yet).

## Status

Home screen ("My Routines" list) is in place, showing persisted routines or
an empty state, with drag-to-reorder (and an accessible move up/down
alternative for screen readers). Navigation uses expo-router file-based
routing (`app/`) to a routine detail screen, where the routine name can be
edited, and tasks can be reordered (drag or accessible move up/down) and
edited (name and duration via a dialog). Routine creation and running a
routine are not yet implemented.

## License

This is proprietary, closed-source software — see [LICENSE](LICENSE) for
details. The "Routinio" name and the contents of `assets/` (icons, logos,
splash screens) are likewise proprietary.
