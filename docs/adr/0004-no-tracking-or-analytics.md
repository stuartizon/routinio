# 0004 — No tracking/analytics, anonymized diagnostics only

**Status:** Accepted

## Context

Routinio deliberately excludes streaks, history, completion stats, and
progress charts as a product decision (it reflects today's routines, not a
log of past behavior — see [CLAUDE.md](../../CLAUDE.md)). Separately, the
app needs a policy on whether it can collect any usage/diagnostic data at
all, since that's a common follow-on ask once an app ships.

## Decision

No analytics or crash reporting exists today. If added later, it must be
anonymized — it must never transmit routine content or anything that
identifies the user or their specific routines/tasks, only aggregate
usage/diagnostic data.

## Consequences

- Even diagnostic/crash-reporting SDKs added in future must be vetted for
  what they capture by default (e.g. disable any payload capture, free-text
  breadcrumbs, or PII collection) before being wired in.
- This is independent of [0001](0001-on-device-only-storage.md): routine
  data itself never leaves the device under any circumstance, regardless of
  whether anonymized diagnostics are ever added.
