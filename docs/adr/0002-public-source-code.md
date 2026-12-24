# 0002 — Public source code, licence to be chosen

**Status:** Accepted

## Context

Routinio is built for personal use and as a portfolio piece, not to make
money. There is no reason to keep the source closed, and a private
repository makes the code and the test builds harder to share.

## Decision

The source code is public. The intent is to let anyone reuse it for any
purpose, under a permissive licence.

Which licence is still open, so the repository has no `LICENSE` file for now.
MIT and Apache 2.0 are the main candidates. Apache 2.0 is slightly more
protective: it also covers patents, asks people to mark the files they
change, and gives no right to the Routinio name.

## Consequences

- Until a licence is added, people can read the code and fork it on GitHub,
  but have no general permission to reuse it.
- Choose the licence before accepting code from anyone else.
- A licence can't be withdrawn from copies people already have, so choosing
  late is safer than choosing wrong.
- New dependencies must not restrict that choice. Avoid GPL/AGPL; permissive
  licences (MIT/BSD/Apache) and unmodified LGPL/MPL libraries are fine.
- Task icons come from Twemoji and keep their own licence, CC BY 4.0, which
  requires credit (see [0007](0007-task-icons-from-twemoji.md)). The project's
  licence can't cover them.
- Anything committed is public for good, so secrets must never be committed.
