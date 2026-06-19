# 0007 — Task icons sourced from Twemoji

**Status:** Accepted

## Context

Tasks need icons for quick visual recognition (e.g. brushing teeth,
stretching). Drawing a growing icon set from scratch is expensive and
inconsistent in style; most icon sets either cost money or carry licenses
incompatible with closed-source distribution.

## Decision

Task icons are sourced from [Twemoji](https://github.com/twitter/twemoji)
(CC BY 4.0), specifically the original `twitter/twemoji` repo, not the
`jdecked` fork (the icon style differs). They are rasterized to 192x192
transparent PNGs and registered in
[`constants/taskIcons.ts`](../../constants/taskIcons.ts). The license is
credited on the About screen. See
[`CLAUDE.md`](../../CLAUDE.md#adding-task-icons) for the exact pipeline
(`scripts/download-icon.sh`, ImageMagick conversion steps).

## Consequences

- New icons must go through the documented pipeline, not be hand-drawn or
  sourced from a different icon set — keeps visual style consistent.
- CC BY 4.0 requires attribution but not source disclosure, so it's
  compatible with [0002](0002-proprietary-license.md)'s closed-source
  requirement.
- Icon style is bound to Twemoji's flat, colorful aesthetic; a different
  visual style would require re-sourcing the whole set, not a one-off swap.
