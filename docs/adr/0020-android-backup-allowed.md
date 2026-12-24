# 0020 — Android backup and phone transfer are allowed

**Status:** Accepted

## Context

[0001](0001-on-device-only-storage.md) ruled out any backup, so changing or
resetting a phone would mean setting up every routine again. Android can back
up an app's data and move it to a new phone by itself, without the app using
the network.

## Decision

Include all app data in Android's backup and phone-to-phone transfer
(`android:allowBackup="true"`, with no exclusion rules). The rest of 0001
stands: the app has no internet permission, account, sync or server.

## Consequences

- If the user has Android backup turned on, a copy of their routines is kept
  in their own Google account. Android 9 and newer encrypt it with the
  phone's screen lock.
- "Your data never leaves your phone" is no longer accurate. The privacy
  policy and store listing must describe the backup.
- Scheduled reminders and alarms are not part of a backup, so the app must
  schedule them again after a restore.
- Data that must not move to another phone belongs in `noBackupFilesDir`.
