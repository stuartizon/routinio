# 0002 — Proprietary, closed-source license

**Status:** Accepted

## Context

The project was scaffolded on 2026-06-12 as "Anchor", a todo app, and
initially relicensed under GPLv3 on 2026-06-13. The next day (2026-06-14)
it was renamed to "Routinio", refocused to the routines-only scope
described in [CLAUDE.md](../../CLAUDE.md), and switched to a proprietary,
closed-source license.

## Decision

Routinio is proprietary, closed-source software (see
[LICENSE](../../LICENSE)). The "Routinio" name and everything under
`assets/` (icons, logos, splash screens) are likewise proprietary, not
covered by any open license.

## Consequences

- New dependencies must not impose copyleft/source-disclosure obligations
  incompatible with closed-source distribution — avoid GPL/AGPL; permissive
  licenses (MIT/BSD/Apache) and unmodified LGPL/MPL libraries are fine.
- Task icons are still sourced from Twemoji under its CC BY 4.0 license
  (asset license, not code license) — see
  [0007](0007-task-icons-from-twemoji.md). CC BY 4.0 requires attribution,
  not source disclosure, so it doesn't conflict with closed-source
  distribution; this is credited on the About screen.
