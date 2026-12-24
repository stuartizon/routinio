# 0003 — Free, with no subscriptions or feature gating

**Status:** Accepted

## Context

Many habit/routine apps monetize via subscriptions, with a limited free
tier (capped number of routines/tasks) pushing users to upgrade. Routinio is
a personal and portfolio project, and isn't meant to make money.

## Decision

The app is free, including on Google Play. All functionality is available to
every user: unlimited routines and tasks, no download price, no in-app
purchases, no subscription and no paywalled features.

## Consequences

- No need for receipt validation, entitlement checks, or a billing SDK.
- Google Play doesn't let a free app become paid. Charging later would need a
  new listing with a new package name.
- Feature decisions are never made in terms of "what's free vs. paid";
  there is only one tier.
