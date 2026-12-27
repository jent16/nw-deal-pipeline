# Decision Log

**Track:** 2, Agent Deal Pipeline
**Start:** Sun Dec 27, 2026, 12:29 PM PT
**End:** _(fill in at submit)_
**Hours worked:** _(fill in at submit)_

> Draft written with Claude from my plan and session notes. ✏️ = rewrite in my own words before submitting.

## The user and the problem, in my own words ✏️

Daniel is an agent with about 30 live deals, and his problem isn't data entry. It's that nothing tells him which deal is about to slip. Success means he opens the app with coffee and knows his day in 30 seconds, and Priya stops asking for status updates because the app already answers.

## Five decisions I made

1. **Decision (product): seven stages, with two backward moves.** Lead → Evaluating → Offer Made → Negotiating → Under Contract → Closed, plus Dead.
   - **Options:** a simple forward-only list, or a free-form status field.
   - **Why:** real deals go backward. A counteroffer sends Negotiating back to Offer Made, and a failed inspection sends Under Contract back to Negotiating. Dead can only be reopened to Lead. Closed is final. Dead requires a reason, so Priya can see *why* deals die.
2. **Decision (product): stale limits depend on the stage, and the morning order is overdue, then stale, then closing this week.**
   - **Options:** one limit for every stage (for example, 10 days), or sorting by close date.
   - **Why:** a Lead quiet for 3 days is going cold; a contract waiting 5 days on an appraisal is normal. The limits are Lead 2, Evaluating 5, Offer Made 3, Negotiating 3, Under Contract 7. A missed promise (an overdue next step) comes first because Daniel made it; silence is second.
3. **Decision (product): Priya can add notes but can't move deals, and her notes don't reset staleness.**
   - **Options:** read-only for Priya, or the same rights as Daniel.
   - **Why:** she needs to ask "any update?" in the deal's history, not in a meeting. But if her note reset the timer, it would hide the exact deal she's worried about. Pipedrive's "rotting" feature resets on any note; I deliberately don't. Her notes are labeled "Priya (Manager)" and show as a badge on Daniel's card until he responds.
4. **Decision (technical): rules as data tables in one pure file, and demo data dated relative to today.**
   - **Options:** rules spread through the UI and database; fixed demo dates.
   - **Why:** [`lib/rules.ts`](lib/rules.ts) has no database or clock, so all 49 moves and every boundary can be tested in milliseconds. Fixed dates would make every deal look "overdue" a week after I submit, so the seed is built relative to today and there's a "Reset demo data" button.
5. **Decision (hosting): Vercel + Neon Postgres, proven with a throwaway app before the clock started.**
   - **Options:** SQLite or JSON files on the host; Render or Railway.
   - **Why:** files on Vercel are wiped on redeploy, which fails the persistence rule. Before starting, I deployed a hello-world, wrote rows, force-redeployed, and confirmed the rows survived. I repeated that test on the real app.

## Boundary rules (my calls)

- **Stale** means quiet for *more than* the stage limit. A Lead touched exactly 2 days ago is fine; on day 3 it's stale.
- **Overdue** means a promise was missed: the next-step date **or the expected close date** is before today, and the deal isn't Closed or Dead. Due today isn't overdue yet. (I added the close date after a final check found that a deal could miss its closing and get no warning at all.)
- **A future next step does not pause staleness.** A Lead with "call back Jan 2" still goes stale after 2 days. Staleness measures whether Daniel is working the deal, and a far-off date can hide a cold lead. Pipedrive does the same.
- **Moving to Under Contract requires an expected close date**, and moving to Closed records the day it closed. Otherwise "closing this week" could never fire for deals put under contract in the app.
- **Closing this week** means the expected close date is today through 7 days out.
- **Days are calendar days in Central time**, not 24-hour blocks. The properties are in TX and GA, and "2 days" to an agent means two calendar days.

## Assumptions

- **One manager, and agents only see their own deals.** If agents shared deals, the "only the agent resets staleness" rule would need a "deal owner" concept.
- **List price stands in for deal value.** The data has no offer or contract prices. If Priya forecasts revenue, she needs the contract price instead.
- **Daniel's own activity is the signal.** Notes, next steps and stage moves all count; Priya's notes don't. If texts and calls happened outside the app, staleness would over-report. That's the case for logging calls.
- **Synthetic people.** Sellers, dates and notes are invented on top of the 30 provided properties.

## What I cut

- **Real login:** the role switcher shows the two roles just as well, with no login wall for reviewers.
- **Drag-and-drop:** "Move to…" buttons work on phones and only offer legal moves.
- **Sending emails or texts, and alerts for Priya:** outside the core problem, and risky in a day.
- **Adding, editing or deleting deals:** the problem is deals slipping, not data entry.
- **AI-drafted follow-ups:** a bonus I chose not to start.

## What broke

- **The demo history had impossible dates.** Two deals had a next step set *after* its due date, which the app itself refuses. "Days in stage" always equaled "days quiet". Closed deals had no close date. All 98 tests passed. I found it by auditing every number in plain SQL and reading the raw history. Fixed, with 3 new tests.
- **npm dropped Vitest's native binary.** The first fix (a macOS-only dev dependency) would have broken the Vercel build; I moved it to `optionalDependencies`.
- **A risk caught before it shipped:** this Next.js version caches pages by default, so a `new Date()` in a page could freeze "today" at build time. Every page reads the date only after `await io()`, as the docs require.
- **Smaller issues:**
  - My `.env.local` paste included a stray comment line.
  - Vercel couldn't connect to GitHub because the Vercel GitHub app isn't installed, so I deploy from the CLI.

## Hosting and cost

- **Hosting and cost:** Vercel Hobby and Neon Postgres Free, so **$0/month** at this scale.
- **What breaks first with 1,000 users tomorrow:**
  1. **No login.** Anyone can act as anyone, and they all share one demo database.
  2. **Neon's free compute limits and cold starts.** The database sleeps when idle, so the first request is slower.
  3. **Loading every deal per page.** The detail page loads all deals and picks one, which is fine at 30 and wasteful at 30,000.
- **Commercial use:** Vercel's Hobby plan isn't licensed for it.

## If I had one more week

1. **Real login, with agents and managers as accounts.** Everything else (alerts, history you can trust) depends on knowing who did what.
2. **A morning digest for Daniel and alerts for Priya** when a deal goes stuck. The dashboard only helps when it's opened; Pipedrive and Follow Up Boss both push.
3. **Logging calls and texts, plus adding and importing deals** from Daniel's spreadsheet. This makes the stale signal honest and gets real data in.
