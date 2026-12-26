# Routinio

Minimal Android app for managing **routines** — named groups of repeating
tasks, such as a morning or evening routine. Built with React Native and
Material Design.

This is not a general-purpose todo app: no one-off tasks, no tracking or
completion history, and no internet connectivity — all data stays on the
device. The app is free, with no subscriptions, in-app purchases or feature
gating.

## Kotlin rebuild

A native Kotlin version is being built in [`kotlin/`](kotlin) and will
replace the Expo app described below (see
[ADR 0019](docs/adr/0019-native-kotlin-app.md)). Open that folder in Android
Studio to run it, or run `./gradlew assembleDebug` there. Debug builds
install beside the Expo app.

To try a pull request on a phone, open it there and tap **Download the test
APK** in the comment CI posts. Each push updates the APK, and it is deleted
when the pull request closes. The newest build of `main` is on the
[latest pre-release](https://github.com/stuartizon/routinio/releases/tag/latest).
Every test build has the same signing key, so each one installs over the last.

CI compares each main screen with its approved picture in
[`kotlin/app/src/test/screenshots/`](kotlin/app/src/test/screenshots), and
shows any difference in a comment on the pull request. To approve a
deliberate change, run `./gradlew recordRoborazziDebug` on Linux and commit
the new pictures.

## Stack

- [Expo](https://expo.dev) — React Native toolchain
- [TypeScript](https://www.typescriptlang.org)
- Android only for now (Material Design)
- [expo-router](https://docs.expo.dev/router/introduction/) — file-based navigation
- [React Native Paper](https://callstack.github.io/react-native-paper/) — Material components
- [`@react-native-async-storage/async-storage`](https://react-native-async-storage.github.io/async-storage/) — on-device persistence
- [`react-native-draggable-flatlist`](https://github.com/computerjazz/react-native-draggable-flatlist)
  (with [`react-native-reanimated`](https://docs.swmansion.com/react-native-reanimated/) and
  [`react-native-gesture-handler`](https://docs.swmansion.com/react-native-gesture-handler/)) — drag-to-reorder routines
- [`expo-notifications`](https://docs.expo.dev/versions/latest/sdk/notifications/) — local notification reminders per routine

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

Notifications are the one exception: `expo-notifications` was removed from
Expo Go in SDK 53, so testing reminders requires a development build or EAS
preview APK — Expo Go can't schedule or receive them.

## Status

Home screen ("My Routines" list) shows persisted routines or an empty
state, with drag-to-reorder (and an accessible move up/down alternative for
screen readers) and a play button to start each routine. Routines can be
created, renamed, and deleted, and their schedule (time of day, frequency,
notification mode) edited. Tasks within a routine can be added, edited
(name, duration, icon), reordered (drag or accessible move up/down), and
removed. The add/edit task screens also show a categorized list of
suggested tasks (name, icon, duration); picking one fills in the task's
fields with that preset, ready to save or tweak further.

Running a routine is implemented: a dedicated run screen steps through each
task with a countdown timer (switching to an overtime count-up if a task
runs long), letting the user complete or skip each task, then shows a
completion summary. Local notifications can remind the user at a routine's
scheduled time, with a per-routine mode (manual, notification, or a
reserved future "alarm" mode) and a home-screen banner if notification
permission is denied.

## License

No license has been chosen yet, so for now the code is public to read but not
licensed for reuse. The plan is a permissive license (see
[ADR 0002](docs/adr/0002-public-source-code.md)).

The task icons in `assets/task-icons/` are from
[Twemoji](https://github.com/twitter/twemoji), copyright Twitter, Inc and other
contributors, licensed under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and converted from
SVG to PNG.
