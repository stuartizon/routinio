# 0003 — No subscriptions or feature gating

**Status:** Accepted

## Context

Many habit/routine apps monetize via subscriptions, with a limited free
tier (capped number of routines/tasks) pushing users to upgrade.

## Decision

All functionality is available to every user — unlimited routines and
tasks, no paywalled features, no "free tier" with artificial limits. The
app may eventually carry a one-time download price, but never a
subscription.

## Consequences

- No need for receipt validation, entitlement checks, or a billing SDK.
- Any future monetization work is a one-time IAP/paid-app listing at most —
  not a recurring billing system.
- Feature decisions are never made in terms of "what's free vs. paid";
  there is only one tier.
