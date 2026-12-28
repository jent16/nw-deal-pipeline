# Deal Pipeline

Keeps a real estate agent's deals from slipping through the cracks, and lets his manager see where the pipeline is stuck without asking him.

**Live URL:** https://nw-deal-pipeline.vercel.app
**Track:** 2, Agent Deal Pipeline
**Video walkthrough:** https://www.loom.com/share/f5a3ebe3fd0f46a0baeeff9cffe0ab55

## The problem

Daniel juggles about 30 live deals in a spreadsheet, texts and sticky notes, and follow-ups get missed. His manager, Priya, can't see where anything stands without a status meeting. This app replaces the spreadsheet. It tells Daniel what to do first each morning and gives Priya the pipeline at a glance.

## What I built

No login: use the **Viewing as** switch at the top.

1. **As Daniel** (the default), the **Today** list shows what needs him, in order:
   - 🔴 **Overdue:** a next step's date or the expected close date has passed.
   - 🟠 **Stale:** no activity for longer than the stage allows.
   - 🔵 **Closing this week.**

   Each card says why in one sentence. Below the list, all his deals are grouped by stage.
2. **Open a deal** to:
   - move it (only the legal moves are offered, and "Mark dead" needs a reason)
   - set a next step with a date
   - add a note
   - read the full history: who did what, when
3. **Switch to Priya** to see:
   - count and value by stage
   - each agent's overdue, stale and closing counts
   - a **Stuck deals** list, worst first
   - a filter by agent

   She can add notes, labeled "Priya (Manager)", but can't move deals or set next steps. Her notes don't reset the stale timer.
4. **Reset demo data** (bottom of the page) re-seeds everything with dates relative to today, so there are always stale and overdue deals to show.

## Key decisions

Full reasoning is in [DECISION_LOG.md](DECISION_LOG.md). The top three:

- **Stale limits depend on the stage:**
  - Lead: 2 days
  - Evaluating: 5 days
  - Offer Made: 3 days
  - Negotiating: 3 days
  - Under Contract: 7 days

  A lead going quiet for 3 days is urgent; a deal under contract waiting on an appraisal isn't.
- **Only the agent's own activity resets staleness.** If Priya's "any update?" counted, it would hide the exact deal she's worried about.
- **The rules are a data table in one file** ([`lib/rules.ts`](lib/rules.ts)) of pure functions, so they're easy to read and test without a database.

## Architecture

| Layer | What | Why |
|---|---|---|
| Rules | [`lib/rules.ts`](lib/rules.ts): stages, allowed moves, stale limits, morning order, roles | Pure functions, fully unit-tested |
| Data | Neon Postgres: `agents`, `deals`, `activity` ([`db/schema.sql`](db/schema.sql)) | Real persistence that survives redeploys (files on Vercel don't) |
| Screens | Next.js 16 (App Router, Server Actions) + Tailwind | One codebase for pages and writes |
| Hosting | Vercel | Free tier, deploys in about 30 seconds |

- **Dates:** every date is a calendar day in Central time, not a 24-hour block.
- **Server checks:** every write (Server Action) re-checks the role and that the deal belongs to the agent, because hiding a button isn't security.
- **Cost:** $0/month at this scale (Vercel Hobby and Neon Free plans).

## Running locally

Needs Node 20.9+ and a Postgres database (a free Neon project works).

```bash
git clone https://github.com/jent16/nw-deal-pipeline.git
cd nw-deal-pipeline
npm install
cp .env.example .env.local   # then set DATABASE_URL to your Postgres connection string
npm run seed                 # creates the tables and loads demo data dated relative to today
npm run dev                  # http://localhost:3000
```

The app needs one environment variable: `DATABASE_URL`.

## Tests

```bash
npm test
```

There are 108 tests:
- **[`lib/rules.test.ts`](lib/rules.test.ts):**
  - every one of the 49 stage-to-stage moves
  - "Dead" needs a reason, and Under Contract needs a close date
  - staleness on the day before, the day of and the day after each stage's limit
  - Closed and Dead never stale
  - overdue (due today vs. yesterday, and a missed close date)
  - closing-this-week edges
  - morning sort order
  - roles, including that a manager's note doesn't reset staleness
  - date math across month ends, year ends and daylight-saving changes
- **[`lib/seed.test.ts`](lib/seed.test.ts):** the demo data has the right mix of problems, every deal's history uses only legal moves, and no history is impossible (such as a next step set after its due date).

`npm run db:check` reads the deals back from the database and runs them through the rules, to confirm dates survive the round trip.

## AI usage

See [AI_LOG.md](AI_LOG.md) and the exported transcripts in [`ai-history/`](ai-history/).

## Known limitations

- **No real login.** Anyone with the link can act as Daniel or Priya. Fine for a demo; the first thing to add for real use.
- **One shared demo database.** A reviewer's changes are visible to the next reviewer until someone clicks **Reset demo data**.
- **"Today" is Central time.** For a user in Pacific time, the day rolls over at 10 PM.
- **No adding, editing or deleting deals** in the app. Deals come from the seed data.
- **No alerts.** Priya has to open the dashboard; nothing is sent to her.
- **List price is used as the deal value.** A real pipeline would track the offer or contract price.
