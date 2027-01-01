# Architecture Decision Records

This directory records significant decisions made about Routinio — what was
decided, why, and what it rules out. It exists so the reasoning behind a
decision survives even after the original discussion (chat, commit, or
issue) is gone.

## When to add one

Add an ADR when a decision is non-obvious from reading the code alone and
would be expensive to get wrong twice — e.g. choosing between two
architectures, ruling out a dependency or pattern, or reversing an earlier
decision. Don't write one for routine implementation choices that are
self-evident from the diff.

## Format

Each ADR is a numbered Markdown file: `NNNN-short-title.md`. Use the next
available number. Keep the structure light:

- **Status** — Accepted, Superseded (link to the replacement), etc.
- **Context** — the problem or question being decided.
- **Decision** — what was decided.
- **Consequences** — what this rules out or commits us to.

Once accepted, treat an ADR as a historical record — don't edit it to match
new decisions. If a decision changes, add a new ADR and mark the old one
Superseded.

## Index

| ADR | Title | Status |
| :-- | :-- | :-- |
| [0001](0001-on-device-only-storage.md) | On-device only storage, no network | Accepted, backup part changed by [0020](0020-android-backup-allowed.md) |
| [0002](0002-public-source-code.md) | Public source code, licence to be chosen | Accepted |
| [0003](0003-no-subscriptions-or-feature-gating.md) | Free, with no subscriptions or feature gating | Accepted |
| [0004](0004-no-tracking-or-analytics.md) | No tracking/analytics, anonymized diagnostics only | Accepted |
| [0005](0005-react-builtin-state-management.md) | React built-ins for state, no external store library | Accepted |
| [0006](0006-platform-native-ui-no-custom-animation.md) | Platform-native UI, no custom animation | Superseded by [0025](0025-bold-material-look.md) |
| [0007](0007-task-icons-from-twemoji.md) | Task icons sourced from Twemoji | Accepted |
| [0008](0008-local-notifications-not-alarms.md) | Local notifications, not alarms, for reminders | Accepted |
| [0009](0009-run-screen-single-route-in-place-phases.md) | Run screen: single route, in-place phase switching | Accepted |
| [0010](0010-routine-view-edit-split.md) | Routine view/edit: single route, in-place mode toggle | Accepted |
| [0011](0011-unified-task-list-for-view-and-edit-modes.md) | Unified task list for view and edit modes | Accepted |
| [0012](0012-routine-edit-mode-draft-session.md) | Routine edit mode: in-memory draft, explicit save | Accepted |
| [0013](0013-add-task-screen-kept-separate-commits-on-back.md) | Add-task screen kept separate from edit-task; commits to the draft only on back | Superseded by [0022](0022-new-task-saved-explicitly.md) in the Kotlin app |
| [0014](0014-single-page-scroll-for-routine-detail.md) | Routine detail screen scrolls as a single page, not a bounded list-in-a-card | Accepted |
| [0015](0015-unified-run-add-fab.md) | Routine detail screen: one FAB for both run and add-task | Accepted |
| [0016](0016-create-routine-uses-the-edit-draft-session.md) | Create-routine screen reuses the edit-mode draft session | Accepted |
| [0017](0017-system-driven-dark-mode.md) | Dark mode follows the system setting, no in-app toggle | Superseded by [0018](0018-theme-preference-override.md) |
| [0018](0018-theme-preference-override.md) | Theme preference setting overrides the system default | Accepted |
| [0019](0019-native-kotlin-app.md) | Rebuild as a native Kotlin app, replacing Expo | Accepted |
| [0020](0020-android-backup-allowed.md) | Android backup and phone transfer are allowed | Accepted |
| [0021](0021-shared-debug-signing-key.md) | Test builds share a committed debug signing key | Accepted |
| [0022](0022-new-task-saved-explicitly.md) | A new task is added only when it's saved | Accepted |
| [0024](0024-screenshot-tests.md) | Screenshot tests with Roborazzi and committed pictures | Accepted |
| [0025](0025-bold-material-look.md) | A bold Material look, with flair mainly while running a routine | Accepted |
