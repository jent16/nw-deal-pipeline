# Verification notes (for the AI log)

## Checkpoint 1: rules.ts (Dec 27, ~12:45 PM PT)

- Tests written before rules.ts; first run failed for the right reason (module missing).
- The allowed-moves table is written out a second time by hand in the test, so the test doesn't just re-read the code's own constant.
- All 90 passed on the first run, so I broke the code on purpose to prove the tests can fail:
  - stale `>` changed to `>=` → 5 tests failed (each stage's "exactly at limit" case)
  - overdue `> 0` changed to `>= 0` → 1 failed ("due today is not overdue")
  - removed Negotiating → Offer Made (counteroffer) → 2 failed
  - manager note resets staleness → 1 failed
- Dates are calendar days in America/Chicago, with tests across month/year ends and both DST switches.
