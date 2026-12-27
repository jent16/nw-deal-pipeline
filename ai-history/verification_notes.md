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

## Checkpoints 3+4: screens (Dec 27, ~12:50 PM PT)

Clicked through in a browser against the real database:
- Board order: overdue (4, 3, 2, 1 days late), then stale, then closing this week.
- Note, next step, and a stage move on 2765 Walnut Dr all saved. The overdue/stale flags cleared, and only legal moves were offered.
- Removed the browser's `required` check and submitted "Mark dead" with no reason: the server refused ("Say why the deal died.").
- As Daniel, opening Marcus's deal (/deals/16) gives a 404.
- As Priya: no move or next-step controls. Her note on a stale deal was labeled "Priya (Manager)" and the deal **stayed stale**.
- Priya's 12 stuck deals match the per-stage "stuck" counts and the seed tests.
- Phone (375px): one column; the "Viewing as" label was hidden on small screens so it doesn't wrap.
- Caught along the way: this Next.js version caches pages, so `new Date()` must come after `await io()` or "today" would freeze at build time.

## Checkpoint 5: deploy + persistence (Dec 27, 2:50 PM PT)

- Deployed to https://nw-deal-pipeline.vercel.app (DATABASE_URL set as a Vercel Secret, production only).
- Wrote a note on the live site ("Persistence check: written before redeploy.") on deal /deals/3.
- Ran `vercel --prod --force`. Production moved from dpl_7D3cu648… to dpl_CVGc8SFR…, and the note was still there after reload.
- GitHub auto-deploy isn't connected (needs the Vercel GitHub app); deploys are run from the CLI.

## Full number check (Dec 27, ~3:00 PM PT)

- Recomputed every dashboard number in plain SQL (no rules.ts): stage counts, $ by stage, 24 open deals / $5.23M, per-agent overdue/stale/closing, 13 stuck. All matched the live site.
- Recomputed $ by stage straight from properties.json with stages typed by hand: matched.
- Found and fixed seed-history bugs (see ai_mistakes.md).

## Final "double check everything" pass (Dec 27, ~3:10 PM PT)

- Fresh clone of the public repo → `npm install`, `npm test`, `next build`, all with no extra steps. No secrets in the repo.
- Every file linked from the docs exists. Fixed the README's Node version (Next 16 needs 20.9+).
- Traced real flows through the rules and found 4 gaps. Fixed 2 that were bugs (Under Contract had no close date; Closed kept the old date). Asked about 2 rule changes; my decisions: a missed close date = Overdue; a future next step does NOT pause staleness. Tests added for all of them (108 total).
- Clicked through Offer Made → Under Contract (asks for a close date, then shows "Closing this week") → Closed ("Closed on: today").
