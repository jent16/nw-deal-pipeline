# Where the AI was wrong (running notes)

Write each one as it happens: what it produced, how I caught it, what I changed.

## npm dropped Vitest's native binary (Dec 27, ~12:40 PM PT)

- **What happened:** after `npm install -D tsx`, Vitest crashed ("Cannot find native binding"), a known npm bug with optional dependencies.
- **First fix the AI made:** pinned `@rolldown/binding-darwin-arm64` as a *devDependency*. That works on a Mac but would make `npm install` fail on Vercel's Linux build (the package only installs on macOS).
- **Caught by:** reviewing the fix before deploying it.
- **Changed to:** `optionalDependencies`, which npm skips on other platforms.

## Seed history the app itself would reject (Dec 27, ~3:00 PM PT)

- **What the AI produced:** seed data where deals 6 and 12 had a next step logged *after* its due date (e.g. "Follow up on the offer (due Dec 25)" set on Dec 26). The app refuses past due dates, so no real agent could create that history. All 98 tests passed anyway, because none checked it.
- **Also wrong:** every live deal entered its stage on the same day as its last activity, so Priya's "In stage" column always equaled "Quiet". And closed deals had no close date.
- **How I caught it:** I didn't trust "everything passes" and asked for a full number check. An independent SQL recount matched the UI, but reading the raw history rows exposed the impossible dates.
- **A second AI mistake inside the audit:** its first audit query compared dates in two formats and flagged every deal; its second used a regex that silently matched nothing and returned "0 problems". Printing raw rows settled it.
- **Changed:** 3 new tests (next step never set after due; days in stage differs from quiet; closed deals have a close date), then fixed the seed. Flag counts stayed identical.

## Moves that silently broke "closing this week" (Dec 27, ~3:15 PM PT)

- **What the AI produced:** "Move to Under Contract" didn't ask for a close date, so a deal that went under contract *in the app* could never be flagged "closing this week". "Move to Closed" kept the old expected date, so "Closed on" showed the wrong day. The tests didn't catch it: they only covered seeded deals, which already had dates.
- **How I caught it:** a final "double check everything" pass that traced real flows through the rules instead of re-running tests.
- **Changed:** Under Contract now requires a close date (not in the past), and Closed records today. 2 new tests in rules.test.ts.
