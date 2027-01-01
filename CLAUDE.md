# Routinio

## Decision Records

Significant decisions (and the reasoning behind them) are recorded in
[docs/adr/](docs/adr/README.md). Before starting a task, check there for any
decision relevant to the area you're touching, rather than re-deriving "why
is it built this way" from scratch or re-litigating something like "why no
Redux" or "why no true alarms." When a task involves a decision of similar
weight (a new architectural choice, ruling out an approach, reversing a
prior ADR), add a new ADR for it as part of the task — see [Definition of
Done](#definition-of-done).

## Kotlin Rebuild

The app is being rebuilt as a native Kotlin app in `kotlin/`, which will
replace the Expo app at the repository root (see
[ADR 0019](docs/adr/0019-native-kotlin-app.md)). New work goes in `kotlin/`.
The Expo app gets no new features or fixes, and the stack, architecture and
commands below describe it, not the Kotlin app.

From `kotlin/`, these must all pass:
`./gradlew verifyRoborazziDebug lintDebug assembleDebug`

`verifyRoborazziDebug` runs all the unit tests and compares each main screen
with its approved picture in `kotlin/app/src/test/screenshots/`. After a
deliberate change to a screen, run `./gradlew recordRoborazziDebug` on Linux,
look at each new picture, and commit them with the code. Never do that just
to make the check pass. Add new screens to `ScreenshotTest` (see
[ADR 0024](docs/adr/0024-screenshot-tests.md)).

Work test-first, and show it in the commits. Each piece of work goes in as:

1. a commit with the failing tests, after running them and seeing them fail
   for the expected reason
2. a commit with the code that makes them pass
3. a commit for any refactoring, with the tests still passing

Keep these separate until the pull request is squash-merged, and don't put
story ids such as "R1" in code or comments.

## Project Overview

Routinio is a minimal Android app for managing **routines** — named groups of
repeating tasks, such as a morning or evening routine.

This is deliberately *not* a general-purpose todo app:

- **No one-off tasks.** Everything in the app belongs to a routine and is
  expected to repeat (daily, specific days, etc.).
- **No tracking/analytics.** No streaks, history, completion stats, or
  progress charts. The app reflects what's in today's routines, nothing more.
- **No internet connectivity, ever.** All data is stored on-device only.
  This is a permanent product constraint, not a v1 limitation — never add
  network calls, sync, or remote storage.
- **No subscriptions, no feature gating.** All functionality is available to
  every user (e.g. unlimited routines/tasks). The app is free, with no
  download price or in-app purchases (see
  [ADR 0003](docs/adr/0003-no-subscriptions-or-feature-gating.md)).
- **Bold, but platform-native.** Follow Material Design and the platform's
  standard components/transitions, so that the app feels like a natural part
  of the OS. Flair and custom animation are welcome mainly while running a
  routine; other screens stay plain (see
  [ADR 0025](docs/adr/0025-bold-material-look.md)).
- **License**: the source is public, and a permissive licence is still to be
  chosen (see [ADR 0002](docs/adr/0002-public-source-code.md)). New
  dependencies must not restrict that choice: avoid GPL/AGPL; permissive
  licenses like MIT/BSD/Apache, and unmodified LGPL/MPL libraries, are fine.

## Tech Stack

- **Expo SDK 54** — React Native toolchain
- **TypeScript** (`strict: true`)
- **React 19 / React Native 0.81**
- **React Native Paper** — Material Design components
- **AsyncStorage** (`@react-native-async-storage/async-storage`) — on-device
  persistence
- **Jest + jest-expo + React Native Testing Library** — unit/component tests
- Android only for now; iOS/web targets are not actively maintained

## Architecture

File structure:

```
app/
  _layout.tsx             # root layout: GestureHandler, PaperProvider, RoutinesProvider, Stack
  index.tsx               # home screen — routines list
  about.tsx               # about screen
  routine/
    new.tsx               # create routine
    [id].tsx              # routine detail: view mode + in-place edit mode
    [id]/task/
      new.tsx             # add task to routine
      [taskId].tsx        # edit task
components/               # presentational components (RoutineCard, TaskRow, etc.)
contexts/
  RoutinesContext.tsx      # exposes useRoutines() to the tree via React context
hooks/
  useRoutines.ts           # owns routines state + AsyncStorage sync
  useNavigationBarColor.ts
storage/
  routines.ts              # thin AsyncStorage read/write helpers (mockable in tests)
  sampleRoutines.ts        # seed data for dev/testing
types/
  routine.ts               # Routine and Task TypeScript interfaces
utils/                    # pure functions: frequency, time formatting, drag reorder
constants/
  taskIcons.ts             # task icon registry
theme.ts                  # react-native-paper theme
```

**State management**: React built-ins only (`useState` / `useReducer`) via
`useRoutines()`, which loads routines from AsyncStorage on mount and writes
back on every mutation. `RoutinesContext` wraps this hook and exposes it via
`useRoutinesContext()` to avoid prop-drilling. Do not introduce an external
state library (Redux, Zustand, etc.).

**Persistence**: AsyncStorage, accessed only through `storage/routines.ts` so
it can be mocked in tests. No remote sync, no backend.

## Adding Task Icons

In the Kotlin app, task icons live in `kotlin/app/src/main/res/drawable-nodpi/`
as `task_icon_<name>.png` (192x192 PNGs, with underscores in the file name) and
are listed in `TaskIcons.kt`. Follow the steps below with those paths, and add
new icons only there. The Expo app keeps its own copies in `assets/task-icons/`,
registered in `constants/taskIcons.ts`. They're sourced from
[Twemoji](https://github.com/twitter/twemoji) (CC BY 4.0, credited on the
About screen) — don't draw new icons from scratch. Use the original Twitter
repo, not the jdecked fork, as the icon style differs.

To add one:

1. Find the emoji's codepoint and download its SVG using the helper script:
   `./scripts/download-icon.sh <codepoint> <output-name>`
   Or manually from:
   `https://raw.githubusercontent.com/twitter/twemoji/refs/heads/master/assets/svg/2714.svg`
2. Before rasterizing, set `width="192" height="192"` on the `<svg>` root
   element. Without this, ImageMagick's SVG renderer rasterizes at the SVG's
   tiny intrinsic size and upscales the result, producing a blurry icon.
3. Convert to PNG with a transparent background:
   `magick -background none <input>-192.svg -depth 8 -type PaletteAlpha PNG8:assets/task-icons/<id>.png`
   — `-background none` is required, otherwise the canvas is filled with
   opaque white instead of being transparent.
4. Verify with `identify -verbose assets/task-icons/<id>.png` that the size
   is `192x192` and `Type: PaletteAlpha` (i.e. it has transparency).
5. Add an entry to `TASK_ICONS` in `constants/taskIcons.ts` (`id`, `label`,
   `category`, `keywords`, `source: require(...)`).

## Coding Conventions

- TypeScript strict mode is on — no `any`, no implicit `undefined`/`null`
  access; fix type errors rather than suppressing them.
- Match existing style: 2-space indentation, single quotes, semicolons,
  trailing commas (see [app/index.tsx](app/index.tsx)).
- Components are PascalCase function components, one per file, file name
  matches component name (e.g. `RoutineCard.tsx`).
- Hooks are camelCase and prefixed with `use` (e.g. `useRoutines.ts`).
- Keep components presentational where possible; push persistence and
  business logic into hooks/storage modules so UI stays easy to test.
- No new dependencies without a clear need — this app should stay minimal.
- No `console.log`/`console.warn`/`console.error`/etc. left in committed
  code. Use them for local debugging only and remove before committing —
  if a condition genuinely needs surfacing, handle it properly (error
  state, thrown error, etc.) instead of logging it.
- No `TODO`/`FIXME`/etc. comments left in committed code. If work is
  genuinely deferred, track it as a task/issue rather than a code comment.
- Code must be free of ESLint errors (`npm run lint`, based on
  `eslint-config-expo`).

## Code Documentation

Clear naming is still the primary tool — a well-named function or component
needs no comment restating what it does (e.g. nothing above
`formatDuration()` saying "formats duration"). Comments and JSDoc are for
what naming can't convey:

- Every component, hook, and util file gets a short comment at the top
  explaining what it is, its overall purpose, and — for components in
  particular — where/how it's intended to be used (e.g. "row in the task
  list on the routine detail screen, not meant to be used standalone").
- Exported functions/components get a JSDoc comment when there's something
  worth saying beyond the signature: purpose, intended usage, parameters or
  return values that aren't obvious from their names/types, or a non-obvious
  constraint/edge case. A trivial one-line pure function with a clear name
  (e.g. a simple predicate) doesn't need JSDoc just to have one.
- Keep these comments up to date as code changes — a stale comment is worse
  than none. When you touch a file's top-of-file comment or a function's
  JSDoc no longer matches its behavior, fix it as part of the same change
  (see [Definition of Done](#definition-of-done)).

## Non-Functional Requirements

- **The app never sends user data anywhere**: routines, tasks, and how the user
  configures/uses them are never synced or transmitted to any remote service
  by the app. This is a permanent constraint. The one exception is Android's
  own backup and phone-to-phone transfer, which the user controls in system
  settings (see [ADR 0020](docs/adr/0020-android-backup-allowed.md)). The app must also be fully
  usable with no network connection at any time — never gate core
  functionality on connectivity.
- **Analytics/crash reporting may be added later, but must be anonymized**:
  if introduced, they must not transmit routine content or anything that
  identifies the user or their specific routines/tasks — only anonymized,
  aggregate usage/diagnostic data.
- **Accessibility**: all interactive elements need accessible
  labels/roles for screen readers (TalkBack); layouts must remain usable
  with larger system font sizes (Dynamic Type / font scaling). Follow
  Material Design accessibility guidance (touch target sizes, contrast).
- **Minimum Android version**: Android 8.0 (API 26) or newer, in line with
  current Expo SDK 54 defaults.
- **Performance/simplicity**: no animation libraries or heavy visual
  effects. Prefer the platform's default transitions and components, and
  respect Android's setting to remove animations.

## Secrets & Local Configuration

This repo is public, so credentials must never be committed — not to
"protect" the app, but because leaking a signing key or API key lets
someone else impersonate this app's updates or abuse a service under this
project's name.

Never commit:

- Android signing keystores (`*.jks`, `*.keystore`) or their passwords —
  already covered by `.gitignore`. The one exception is
  `kotlin/debug.keystore`, which only signs test builds (see
  [ADR 0021](docs/adr/0021-shared-debug-signing-key.md)).
- Play Console / Google Play service-account JSON (used for automated
  publishing).
- Firebase/Google config files (`google-services.json`,
  `GoogleService-Info.plist`), if added later.
- Any API key or token for a future analytics/crash-reporting service —
  store these as EAS/Expo build secrets or local `.env` files, never
  inline in source.

If a feature needs a secret, add the file pattern to `.gitignore` and
document in the PR/commit what local setup is needed — don't rely on the
build being broken for everyone else as a substitute for proper secret
management.

## Testing

- **TDD, red-green-refactor**: for new behavior, write a failing test
  first (red), write the minimum code to make it pass (green), then
  refactor with the test suite green throughout. Don't write
  implementation code that has no failing test driving it.
- Test runner: `npm test` (Jest with the `jest-expo` preset).
- Use React Native Testing Library; query by text/role/label as a user
  would, not by implementation details (no snapshot-only tests).
- Co-locate tests next to the code under test as `*.test.tsx` /
  `*.test.ts`.
- Mock the `storage/` module in component/hook tests rather than hitting
  real AsyncStorage.
- New features (especially anything touching `useRoutines()` or
  persistence) need test coverage for the happy path and at least one edge
  case (e.g. empty list, persisted data on reload).

## Definition of Done

- Built using TDD (red-green-refactor); tests were written before the
  implementation they cover.
- `npx tsc --noEmit` passes with no errors.
- `npm test` passes, including new tests for the change.
- `npm run lint` passes with no errors.
- No `console.*` statements left in the diff.
- No `TODO`/`FIXME`/etc. comments left in the diff.
- Feature works when manually verified — including with no network connection.
  Expo Go is sufficient for most testing. Exception: `expo-notifications` was
  removed from Expo Go in SDK 53, so any feature touching notifications
  requires a development build or EAS preview APK. **The user runs the app
  themselves** — don't start dev servers, launch emulators, or use the
  `run`/`verify` skills on this project; rely on `tsc`/`lint`/`jest` and ask
  the user to check the UI.
- Accessibility basics checked: labels present, layout doesn't break with
  larger font sizes.
- No new dependencies added unless necessary, and noted in the PR/commit
  description if so.
- If `package.json`/`package-lock.json` changed, `npm ci` succeeds locally
  (matches the clean-install CI uses — `npm install` alone can mask
  peer-dependency conflicts that `npm ci` treats as errors).
- Considered whether README.md needs updating (stack, commands, status, or
  product description) and updated it if so.
- Considered whether the task involved a significant or non-obvious
  decision (new architecture, ruling out an approach/dependency, reversing
  a prior decision) and added an ADR under `docs/adr/` if so — see
  [Decision Records](#decision-records).
- Touched files have an accurate top-of-file comment and JSDoc on exported
  functions/components per [Code Documentation](#code-documentation); added
  or corrected where missing or stale.
