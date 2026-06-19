# 0005 — React built-ins for state, no external store library

**Status:** Accepted

## Context

Routinio's state is a single list of routines (each with tasks), persisted
to AsyncStorage. State libraries like Redux or Zustand are common defaults
in React Native apps even when the state shape is this simple.

## Decision

State is managed with React built-ins only (`useState`/`useReducer`),
owned by [`hooks/useRoutines.ts`](../../hooks/useRoutines.ts), which loads
from AsyncStorage on mount and writes back on every mutation.
[`contexts/RoutinesContext.tsx`](../../contexts/RoutinesContext.tsx) wraps
that hook and exposes it via `useRoutinesContext()` to avoid prop-drilling.
No external state library is used.

## Consequences

- Avoids an extra dependency and its associated boilerplate (actions,
  selectors, store config) for a state shape that doesn't need it.
- All state logic lives in one hook, which is straightforward to unit test
  with the `storage/` module mocked.
- If the state shape grows substantially more complex in the future, this
  decision should be revisited rather than assumed to hold forever — but
  the bar for introducing a store library should be high.
