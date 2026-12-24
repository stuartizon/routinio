# 0021 — Test builds share a committed debug signing key

**Status:** Accepted

## Context

CI publishes an APK for each pull request, to try on a phone. Android only
installs an update signed with the same key as the installed app. By default
each machine, and each CI run, makes its own debug key, so every build would
mean uninstalling the last one and losing its routines.

The key could be a GitHub Actions secret, but then builds made elsewhere
would need a copy of it too.

## Decision

Commit one debug key, `kotlin/debug.keystore`, with Android's standard debug
passwords, and sign every debug build with it. This is the only exception to
the rule against committing keystores.

## Consequences

- Test builds from CI and from any checkout install over each other.
- Anyone who can read the repo can sign an app that installs over a test
  build (`com.routinio.debug`). They can't do that to the Play Store app,
  which has another id and key.
- The debug key must never sign a release. The release key stays out of the
  repo.
