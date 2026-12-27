# Where the AI was wrong (running notes)

Write each one as it happens: what it produced, how I caught it, what I changed.

## npm dropped Vitest's native binary (Dec 27, ~12:40 PM PT)

- **What happened:** after `npm install -D tsx`, Vitest crashed ("Cannot find native binding"), a known npm bug with optional dependencies.
- **First fix the AI made:** pinned `@rolldown/binding-darwin-arm64` as a *devDependency*. That works on a Mac but would make `npm install` fail on Vercel's Linux build (the package only installs on macOS).
- **Caught by:** reviewing the fix before deploying it.
- **Changed to:** `optionalDependencies`, which npm skips on other platforms.

## Seed history the app itself would reject (Dec 27, ~3:10 PM PT)

- **What the AI produced:** seed data where deals 6 and 12 had a next step logged *after* its due date (e.g. "Follow up on the offer (due Dec 25)" set on Dec 26). The app refuses past due dates, so no real agent could create that history. All 98 tests passed anyway, because none checked it.
- **Also wrong:** every live deal entered its stage on the same day as its last activity, so Priya's "In stage" column always equaled "Quiet". And closed deals had no close date.
- **How I caught it:** I didn't trust "everything passes" and asked for a full number check. An independent SQL recount matched the UI, but reading the raw history rows exposed the impossible dates.
- **A second AI mistake inside the audit:** its first audit query compared dates in two formats and flagged every deal; its second used a regex that silently matched nothing and returned "0 problems". Printing raw rows settled it.
- **Changed:** 3 new tests (next step never set after due; days in stage differs from quiet; closed deals have a close date), then fixed the seed. Flag counts stayed identical.
