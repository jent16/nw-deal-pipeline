# AI Log

> Draft written with Claude from my session notes. Sections marked ✏️ need to be rewritten in my own words before I submit.

## Tools I used

- **Claude Code (Claude Opus 5.5)** in the Claude desktop app: planning, writing the code and tests, running the database and deploy commands, and clicking through the app in its built-in browser.
- **Neon MCP plugin** (through Claude Code): created and checked the pre-flight database. I copied the real app's connection string myself, so it never went into a transcript.
- **Web search** (through Claude Code): looked up how Pipedrive handles stuck ("rotting") deals, to compare with my stale rule.

## Three prompts that mattered

1. **"Start now"** (with my Track 2 build plan): Claude built from my plan: the stage list, the allowed moves, the per-stage stale limits, and "Priya's notes don't reset staleness". It asked me to confirm four boundary rules (is exactly 2 days stale? is due today overdue?). I confirmed them, and they're in the decision log.
2. **"Double check all of the numbers first... so far everything has been correct"**: I didn't trust 98 passing tests. This found real bugs in the demo data (below).
3. **"Find a dashboard on Mobbin... for another app or website"**: Mobbin needed a login, so Claude compared against Pipedrive instead. I kept my design, borrowed the tinted "rotting" tile, and wrote down where my stale rule deliberately differs.

## Where the AI was wrong

1. **Demo history that the app itself would reject.** The seed data had deals with a next step "set" a day *after* its due date (deal 6: "Follow up on the offer, due Dec 25" logged Dec 26). The app refuses past due dates, so no real agent could produce that. Also, every live deal entered its stage on the same day as its last activity, so Priya's "In stage" column always equaled "Quiet". And closed deals had no close date. **All 98 tests passed.** **Caught by:** my request for a full number check. The dashboard totals were right (checked against plain SQL and the raw JSON), but the raw history rows were not. **Changed:** 3 new tests that failed on the old data, then fixed the seed. The flag counts stayed identical.
2. **The audit itself was wrong twice.** Claude's first audit query compared dates in two formats and flagged every deal as broken. Its second used a regex that silently matched nothing and reported "0 problems". **Caught by:** Claude, when the results didn't match what I'd already seen. Printing the raw rows instead of trusting either summary settled it.
3. **A fix that would have broken the deploy.** npm dropped Vitest's native binary. Claude's first fix pinned a macOS-only package as a dev dependency, which works on a Mac but fails `npm install` on Vercel's Linux build. **Caught by:** Claude, reviewing its own fix before deploying. **Changed:** moved it to `optionalDependencies`.
4. **Wrong elapsed time.** After checkpoints 3–4, Claude told me I was "about 2½ hours in". It was about 20 minutes, and the wrong time also went into my notes. **Caught by:** Claude, when it read the real clock at the next checkpoint. Fixed in the notes.
5. **Moves that silently broke "closing this week".** "Move to Under Contract" didn't ask for a close date, so a deal put under contract in the app could never be flagged as closing. "Move to Closed" kept the old expected date. The tests only covered seeded deals, which already had dates. **Caught by:** my request to "double check everything", which led to tracing real flows instead of re-running the tests. **Changed:** Under Contract now requires a close date, and Closed records today. 2 new tests.

## How I verified the work

- **Rules (`lib/rules.test.ts`):** all 49 stage-to-stage moves, checked against a hand-written copy of the table. Staleness is tested for every stage on the day before, the day of, and the day after its limit. Overdue is tested for today vs. yesterday, and day counting across month ends, year ends and both daylight-saving switches.
- **Proved the tests can fail:** I broke the code on purpose four times (`>` to `>=` for stale, `> 0` to `>= 0` for overdue, removed the counteroffer move, let manager notes reset staleness). Each break failed 1–5 tests.
- **Seed data (`lib/seed.test.ts`):** the right mix of stale, overdue, dead and closing deals, counted with the real rules. Every history uses only legal moves, no event is in the future, and no next step is set after its due date.
- **In the browser, against the real database:** added a note, set a next step and moved a stage. "Dead" with no reason was refused by the server even with the browser's check removed. Daniel can't open another agent's deal (404). Priya's note stays labeled and the deal stays stale. Checked the phone layout.
- **Independent recount:** every dashboard number was recomputed in plain SQL and from `properties.json`. Both matched the live site.
- **Persistence:** wrote a note on the live site, ran `vercel --prod --force`, and the note survived on the new deployment.

## What I did without AI ✏️

- Picked Track 2 and wrote the build plan: the stages, the allowed moves (including counteroffer and inspection-issue moves back), the stale limits per stage, the morning order, and the cut list.
- Decided Priya can add labeled notes but can't move stages, and that her notes **don't** reset staleness.
- Confirmed the four boundary rules.
- Refused to accept "all tests pass" and asked for the number audit that found the seed bugs.
- What I wouldn't trust AI with on a team: _(my words)_

## Full history

Exported Claude Code transcripts are in [`ai-history/`](ai-history/), along with `ai_mistakes.md` (running notes) and `verification_notes.md` (what was checked and when).
