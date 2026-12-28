# Session 1: Prep and planning (Dec 23–27, before the 24-hour window)
Readable export of a Claude Code session. Tool output is truncated; personal details are removed.

## User · 2026-12-23 06:15 UTC

@"/Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/challenge_handoff.md"
got hits  start outlining the steps and seing what i need to do

## Claude · 2026-12-23 06:15 UTC

You have 7 days from the email, so today (Tue Dec 22) leaves enough time. Here's the order I'd do it in.

## Phase 0: Before the clock starts (Dec 22–26)

**1. Read the real brief (30 min).** Clone the repo and read it yourself. The handoff is a summary, so check it against the source, especially:
- the Track 2 section, word for word
- `data/properties.json`: how many fields it has, whether it has prices, and whether you'll need to make up agents and stages
- `templates/` (README, AI_LOG, DECISION_LOG): what each one asks for

**2. Make the decisions you're allowed to make now (1 hr, on paper, no code):**
- **Track:** 2 (Agent Deal Pipeline), unless something in the brief changes your mind.
- **Stack:** I'd use Next.js + TypeScript on Vercel with Neon Postgres and Vitest. That's one repo and one host, with no separate API server to deploy.
- **Stage list, allowed moves and staleness limits:** the handoff already has a draft. Settle the open one: can a Dead deal be reopened? Simplest answer: yes, only back to Lead, and it's logged.
- **Roles:** a role switcher (Daniel / Priya) with no login. This clears the "no login wall" rule with nothing extra to build.
- **What to cut:** write it down now, e.g. auth, drag-and-drop, and AI follow-up drafts unless there's time left over.

**3. Pre-flight the infrastructure (1–2 hrs).** This is where the 24 hours usually get lost.
- Create Neon, Vercel and GitHub accounts if you don't have them.
- Deploy a throwaway hello-world that writes one row and reads it back.
- Redeploy, then confirm the row is still there and the env vars work.
- Keep this in a **separate throwaway repo**. It isn't challenge code, and you'll mention it under hosting in the decision log.

**4. Set up AI logging.** Decide where transcripts go (`ai-history/`). Start a blank "AI was wrong" note you'll add to during the build.

**5. Book the build day.** Sun Dec 27 or Mon Dec 28, with 6 clear hours. The latest legal start is **Tue Dec 29, 6:02 AM PT**, so don't plan for that one.

## Phase 1: Build day (about 6 hrs, starting from a fresh repo)

| Hour | Work |
|---|---|
| 0 | Write the start time with timezone. Fill the top of the decision log (user, problem, stages). |
| 0–1 | Schema (agents, deals, activity), the transition table, the staleness function, and **tests first**. |
| 1–3 | API and Daniel's board: deals grouped by stage, the morning sort order, deal detail (move, note, next step), attention badges. |
| 3–4 | Seed script (30 properties to deals, including stale, overdue and dead ones) and Priya's dashboard. Deploy, then redeploy to prove persistence. |
| 4–5 | Mobile pass, README, AI log, decision log. |
| 5–6 | Record the 3–5 min video on the live URL. Write the end time and hours worked. |

## Phase 2: Submit (reply to Vinay)

Send: your name, email and resume; the track; the live URL; the repo URL; the video URL; the AI history; and start/end times with hours worked.

## Biggest risks to watch
- **Persistence:** SQLite on a free host gets wiped on redeploy and fails the floor. Use Postgres.
- **Scope creep:** the score rewards "the right 20%", not more features.
- **AI evidence:** 25 points depend on showing where the AI was wrong. Log those moments as they happen, because you can't reconstruct them afterward.

Do you want to lock in Track 2 with Next.js + Neon + Vercel so we can do the hello-world persistence pre-flight next?

## User · 2026-12-27 09:16 UTC

im confised what is being asked of me tho nor gonna lue, https://github.com/manpow/intern-build-challenge i know m supposedd to silve tbhe p[roblem but 1 how and what are the checkpoints or deliverables i need

> **Tool: Bash** — `cd /private/tmp/claude-501/s/787761705331/scratchpad && rm -rf brief && git clone -q --depth 1 https://github.com/manpow/intern-build-challenge.git brief && find brief -type f -not -path '*/.git/*' | head -50 && cat brief/README.md`

<details><summary>result</summary>

```
brief/README.md
brief/tracks/02-agent-pipeline.md
brief/tracks/03-messy-property-data.md
brief/tracks/01-investor-marketplace.md
brief/templates/AI_LOG.md
brief/templates/README_TEMPLATE.md
brief/templates/DECISION_LOG.md
brief/templates/SUBMISSION.md
brief/data/properties.json
brief/data/README.md
brief/data/properties.csv
brief/data/messy-properties.csv
# Build Challenge: Software Development Interns

We are hiring software development interns.

This is not a coding test. There is no single right answer. We want to see three things:

1. How creatively you use AI.
2. How independently you can ship and host a working product.
3. How well you grasp a real-world concept and turn it into software.

Use any AI tools you want. Use any stack you want. Host it anywhere you want.

Show your work.

## Pick one track

| Track | The problem in one line |
| --- | --- |
| [1. Investor Marketplace](tracks/01-investor-marketplace.md) | An investor gets 40 listings a week and has 10 minutes to pick the 3 worth a closer look. |
| [2. Agent Deal Pipeline](tracks/02-agent-pipeline.md) | An agent is juggling 30 live deals in spreadsheets and sticky notes, and deals are slipping. |
| [3. Messy Property
… [3836 more chars]
```
</details>

> **Tool: Bash** — `cd /private/tmp/claude-501/s/787761705331/scratchpad/brief && cat tracks/02-agent-pipeline.md templates/SUBMISSION.md && head -c 800 data/properties.json && echo && cat data/README.md | head -40`

<details><summary>result</summary>

```
# Track 2: Agent Deal Pipeline

## The situation

Daniel is a real estate agent who works with investors. At any time he has about 30 live deals.

Each deal moves through stages. A homeowner lead comes in. Daniel evaluates the house. He makes an offer. The seller accepts or negotiates. Contracts get signed. The deal closes, or it falls apart.

Today Daniel tracks this in a spreadsheet, text messages, and sticky notes. Deals slip. Follow-ups get missed. His manager, Priya, cannot see where anything stands without asking him.

## Your job

Build something that keeps Daniel's deals from slipping, and lets Priya see the pipeline without a status meeting.

That is the whole brief. What the product looks like is your decision.

## Starting data

[`data/properties.json`](../data/properties.json) has 30 synthetic properties you can turn into deals. Invent the sellers, stages, dates, and notes. Make the data realistic enough that the product has something true to show. A pipeline where every deal is healthy proves nothing. Include stale deals, overdue follow-ups, and a few that fell apart.

## Concepts you will need to grasp

You do not need a real estate background. You do need to think cl
… [5483 more chars]
```
</details>

## Claude · 2026-12-27 09:17 UTC

I read the repo. Here it is in plain terms.

## What they're asking

It's not a coding test. **Build a small, working web app that solves one made-up business problem, put it online, and show how you built it.** They're judging your thinking (how you use AI, how you handle shipping, whether you understand the user), not how much code you write.

## The "how": you pick one of 3 problems

| Track | The problem |
|---|---|
| 1. Investor Marketplace | An investor has 10 minutes to pick 3 good deals out of 40 |
| **2. Agent Deal Pipeline** ← recommended | A real estate agent has 30 deals in spreadsheets and sticky notes, and they're slipping |
| 3. Messy Property Data | Data from 5 sources is full of errors and duplicates |

**Track 2 in one sentence:** build a deal tracker so Daniel (the agent) never misses a follow-up, and Priya (his manager) can see how every deal stands without asking him.

The brief leaves the details to you on purpose: "What the product looks like is your decision." You decide the stages, the rules and the layout, then write down why.

## The deliverables (9 things to submit)

**The app itself:**
1. A **live URL** anyone can click. Running it locally doesn't count.
2. **Daniel's view:** his deals grouped by stage. He can move a deal, add a note, and set a next step with a date.
3. **Deals that need attention look different** (overdue, stale).
4. **Priya's view:** deal count and $ value per stage, plus which deals are stuck.
5. **Data that persists:** a real database, so nothing disappears after a refresh or a redeploy.
6. **Works on a phone.**
7. **Tests** for the stage rules and staleness rules.

**The paperwork (templates are in the repo):**
8. A public GitHub repo with a README, an **AI log** (including where the AI was wrong and how you caught it) and a **decision log** (why you chose your stages, your host, and so on).
9. A **3–5 min video** walking through the live app, plus your AI chat history.

Then you reply to the email with all the links, your start and end times, and the hours you worked.

## Checkpoints (your build day)

1. **Start the clock.** Write down the time. This starts your 24 hours.
2. **Rules + tests.** Stages, allowed moves, and when a deal counts as "stale."
3. **Daniel's screen works**, saved in the database.
4. **Seed data:** 30 fake deals, some healthy, some stale, some dead.
5. **Priya's screen works.**
6. **Deployed.** Redeploy once to prove the data survives.
7. **Docs:** README, AI log, decision log.
8. **Video + submit.**

That's about 5–6 hours of real work.

## ⚠️ Timing

Today is **Sun Dec 27**. You must **start by Tue Dec 29, 6:02 AM PT** at the latest. Realistically that means **starting tomorrow (Mon Dec 28)**. Today, spend about an hour setting up accounts (GitHub, Vercel, Neon database) and test a tiny deploy, so setup problems don't eat into your 24 hours.

Want to do the account setup and test deploy together right now?

## User · 2026-12-27 09:31 UTC

im going to stazt monday morning or minday at around noon, does that coiunt as strating the 24 hoiurs or no

## Claude · 2026-12-27 09:31 UTC

Yes, either one works. **The 24 hours start whenever you decide to start**, and you write that time down yourself. They only check two things: that you start within 7 days of the email, and that you finish within 24 hours of the time you wrote.

**If you start Monday Dec 28 at noon PT:**
- That's within the 7-day window. The latest allowed start is Tue Dec 29, 6:02 AM PT.
- Your 24 hours end **Tuesday Dec 29 at noon PT**. Submit before then.
- In your submission, write it like this: "Start: Mon Dec 28, 12:00 PM PT. End: Tue Dec 29, [time] PT. Worked ~6 hrs."

**What doesn't start the clock:**
- reading the brief
- picking your track
- planning stages and rules on paper
- creating accounts (GitHub, Vercel, Neon)
- a throwaway "hello world" deploy test (mention it in the decision log)

**What does count as starting:** writing the actual app code. Do all of that after you write down your start time, in a fresh repo.

**My suggestion:** do the account setup Monday morning, then start the clock at noon. Six hours of work puts you done around dinner Monday, with plenty of buffer before Tuesday noon.

## User · 2026-12-27 09:33 UTC

ok plan out teh steps first, i was thinking of having like files that hold all the data or the checks that we want, or is that somehitng thats already normal in practive, iwant something taht is effeective and efficient, not sure how i would do that tho. If the data is in teh spreadsheet im asusming we just need to parse the info, for sure a refresh button for any new deals or numbers that changed. awlk me through track 2 and what we need to do and check for in this track

## Claude · 2026-12-27 09:34 UTC

Two of your assumptions need correcting first, because they change the whole design.

## Fixing two assumptions

**1. "Parse the spreadsheet + a refresh button": not quite.**
The spreadsheet is Daniel's *problem*, not the data source. **Your app replaces the spreadsheet.** The data lives in a database. When Daniel moves a deal or adds a note, it saves right away, so there's nothing to "refresh."

The `properties.json` file is only starting material. You load it **once** with a seed script, which turns the 30 properties into 30 deals with made-up sellers, stages and dates.

**2. "Files that hold the data or the checks": half right, and yes, it's normal practice.**
- **Checks/rules → files.** You write the rules as data in a code file: a table of allowed moves and a table of staleness limits. One file, easy to read and easy to test. This is the effective, efficient part.
- **Deal data → database, not files.** Files on Vercel get wiped on redeploy, which fails the "data survives a redeploy" requirement. So deals, notes and history go in Postgres (Neon).

**Where your refresh idea does fit:** a **"Reset demo data"** button that re-runs the seed with dates *relative to today*. If you hardcode dates like "Dec 20," then by the time reviewers open the app in January, every deal looks stale. Relative dates ("last contact = 6 days ago") keep the demo true whenever they look. Put that in the decision log.

## How the app is built (3 layers)

```
rules.ts      → the checks: allowed moves, stale limits, "needs attention" logic
               (plain functions, no database, so they're easy to test)
database      → agents, deals, activity log
screens       → Daniel's board, deal detail, Priya's dashboard
```

## Step 1: Decide the rules (you can do this before Monday)

**Stages:**
`Lead → Evaluating → Offer Made → Negotiating → Under Contract → Closed`, plus `Dead`.

**Allowed moves (the table):**
| From | Can go to |
|---|---|
| Lead | Evaluating, Dead |
| Evaluating | Offer Made, Dead |
| Offer Made | Negotiating, Under Contract, Dead |
| Negotiating | Offer Made (counteroffer), Under Contract, Dead |
| Under Contract | Closed, Negotiating (inspection issue), Dead |
| Closed | nothing (final) |
| Dead | Lead only (reopened, logged) |

Extra rule: moving to Dead **requires a reason**.

**Staleness (depends on the stage):** days since the last activity on the deal.
| Stage | Stale after |
|---|---|
| Lead | 2 days |
| Evaluating | 5 |
| Offer Made | 3 |
| Negotiating | 3 |
| Under Contract | 7 |

**What "needs attention" means, in priority order (this is Daniel's morning list):**
1. 🔴 **Overdue:** the next-step date is before today
2. 🟠 **Stale:** no activity past the stage limit
3. 🔵 **Closing this week:** the expected close date is within 7 days
4. Everything else

## Step 2: Database (3 tables)

- **agents:** id, name (Daniel plus 2 more, so Priya has a team to see)
- **deals:** property info, agent, stage, value (use `list_price`), seller name, next step text and date, expected close date, last activity date
- **activity:** deal, who, when, type (stage change / note / next step), from→to, text. This answers Priya's "what happened on this deal?"

## Step 3: Screens

**Daniel's screen (the main one):**
- At the top, a **"Today" list**: overdue, then stale, then closing soon. He knows his day in 30 seconds.
- Below that, deals **grouped by stage** (columns on desktop, stacked on phone), with colored badges on deals that need attention.
- Tap a deal to open its **detail page**: move stage (only legal moves shown), add a note, set next step + date, and see the full history.

**Priya's screen:**
- Count and **$ value per stage**
- A **stuck deals** list: days in stage vs the limit, worst first, with which agent owns each
- Filter by agent
- Optional: conversion % between stages

**Roles:** a simple switcher at the top: "Viewing as Daniel / Priya". No login, so reviewers get straight in.

## Step 4: What to test (the "checks")

These are the tests reviewers will look for:
- **Every move in the table is allowed, and every move not in it is blocked.** Loop over all 49 from→to pairs.
- Moving to Dead without a reason fails.
- Closed can't move anywhere.
- **Staleness edge cases:** a Lead at exactly 2 days, is it stale or not? Pick one, test it, and document it. AI often gets this boundary wrong, which makes a great AI-log story.
- Overdue: a next step due today isn't overdue, one due yesterday is.
- The morning sort puts overdue before stale before closing soon.

## Step 5: Build order on Monday (checkpoints)

| # | Checkpoint | ~Time |
|---|---|---|
| 0 | Write the start time. Fresh repo. | 5 min |
| 1 | `rules.ts` + tests all passing | 1 hr |
| 2 | Database tables + seed script (30 deals, including ~5 stale, ~4 overdue, 3–4 dead) | 45 min |
| 3 | Daniel's board + deal detail, saving to the database | 1.5 hr |
| 4 | Priya's dashboard | 45 min |
| 5 | Deploy to Vercel, redeploy, confirm the data survived | 30 min |
| 6 | Phone layout check | 20 min |
| 7 | README, AI log, decision log | 45 min |
| 8 | Video + submit | 45 min |

**Cut list (decide now):** real login, drag-and-drop, email/SMS, AI follow-up drafts (only if you finish early).

Want me to save this as a planning doc you can keep open on Monday?

## User · 2026-12-27 09:47 UTC

ok so were just ceating a website or dashboard for the guy and for teh assistant to make decisions, what is the cut list

## Claude · 2026-12-27 09:47 UTC

Yes, it's a website with two views. One small fix: **Priya is Daniel's manager, not his assistant.** She doesn't make decisions on his deals. She checks on how the team is doing and spots deals that are stuck.

- **Daniel (agent):** "What do I need to do today?" He works his deals: moves stages, adds notes, sets follow-ups.
- **Priya (manager):** "How's the pipeline, and where are things stuck?" She mostly reads. She sees all agents' deals.

## What a "cut list" is

It's the list of features you **deliberately chose not to build**. The brief says "build the right 20%," and the video asks for "one thing you cut." Cutting on purpose shows judgment, and you explain why in the decision log.

**My suggested cut list:**

| Cut | Why it's OK to skip |
|---|---|
| Real login/passwords | The brief says no login wall. A "Viewing as Daniel / Priya" switcher shows the roles just as well. |
| Drag-and-drop between stages | A "Move to…" button does the same job, works better on a phone, and is easier to limit to legal moves. |
| Sending emails/texts | It isn't part of the core problem, and it's risky to build in 6 hours. |
| Alerts/notifications for Priya | Her dashboard already answers "what's stuck." Alerts can be a "next step" item in the video. |
| Editing or deleting deals | Daniel's problem is deals slipping, not data entry. Seed data covers it. |
| Adding new deals through the app | Same reason. Mention it as "what I'd build next." |
| AI-drafted follow-up messages | **Only if you finish early.** It's a strong bonus for the AI score, but not required. |

The brief requires the core (board, move/note/next step, attention badges, Priya's dashboard, tests), so none of that goes on the cut list.

Want me to save the full plan with this cut list as a doc you can follow Monday?

## User · 2026-12-27 10:42 UTC

Yes, save it

> **Tool: ToolSearch** — `select:mcp__ccd_directory__change_directory`

> **Tool: mcp__ccd_directory__change_directory** — `{"path": "/Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027"}`

> **Tool: mcp__ccd_turn__update_plan** — `{"items": [{"content": "Move session to the challenge folder", "status": "completed"}, {"content": "Write the Track 2 build plan file", "status": "in_progress"}], "scope": "continuation"}`

<details><summary>result</summary>

```
Folder access granted: /Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027

The session's working directory will move to this folder when the current turn ends. Until then, use this exact absolute path with Read/Write/Edit/Grep/Glob and in Bash commands. You are not called again when it moves, so don't promise to confirm it or say it has already moved.
```
</details>

<details><summary>result</summary>

```
Plan shown (2 steps).
```
</details>

> **Tool: Write** — `/Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/track2_build_plan.md`

<details><summary>result</summary>

```
File created successfully at: /Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/track2_build_plan.md (file state is current in your context — no need to Read it back)
```
</details>

## Claude · 2026-12-27 10:44 UTC

I saved the plan as [track2_build_plan.md](track2_build_plan.md), right next to `challenge_handoff.md`.

It has everything we talked about, with checkboxes you can tick off on Monday:
- **Timing:** start at noon Monday, finish before noon Tuesday PT.
- **Monday morning setup:** accounts and a test deploy, all before the clock starts.
- **The rules:** stages, allowed moves, when a deal goes stale, and the order of Daniel's morning list.
- **The database and screens:** for both Daniel and Priya.
- **The tests:** what reviewers will look for.
- **9 build checkpoints:** each with a time estimate.
- **The rest:** the cut list, what to note about the AI as you go, what goes in the decision log, the video outline, and the submission checklist.

## User · 2026-12-27 19:38 UTC

whath exactly counts as something ai gets wrong, is it just everytihing that doesnt align with me or what

## Claude · 2026-12-27 19:38 UTC

No. A different preference isn't an AI mistake. A mistake is something that's **actually wrong**: it breaks, it gives the wrong answer, or it contradicts the brief. If you shipped it, a reviewer could point at it and say "that's a bug."

## Counts as "AI got it wrong" ✅

| Type | Track 2 example |
|---|---|
| **Logic bug** | Staleness counted from when the deal was *created*, not from its last activity. |
| **Off-by-one / boundary** | A Lead at exactly 2 days isn't marked stale, but your rule says it should be. |
| **Date/timezone bug** | A next step due *today* shows as overdue, because the AI compared timestamps in UTC instead of dates in PT. |
| **Broke a rule you set** | The UI lets you move Closed → Negotiating, or move to Dead without a reason. |
| **Contradicts the brief** | It used SQLite or a JSON file for storage, which gets wiped on redeploy. |
| **Wrong numbers** | Priya's $ total by stage includes Dead deals, or counts a deal twice. |
| **Made-up stuff** | It calls a library function or config option that doesn't exist. |
| **Missing case** | Seed data where every deal is healthy, which the brief explicitly says proves nothing. |
| **Security slip** | The database password was hardcoded in the code instead of an env var. |

## Doesn't count (but still useful) ⚠️

- **Style or preference:** "I'd name it differently," "I like blue better." Skip these.
- **A judgment call where you overruled it:** the AI suggested drag-and-drop or a real login system, and you said no. That's not an error. It's a **decision**, so it goes in the **decision log** ("AI suggested X, I chose Y because…"). Those still earn points under product judgment.

## How to catch them (this is what earns the 25 points)

1. **Tests first.** Write the edge-case tests *before* asking the AI for the code. When a test fails, you have a perfect story.
2. **Check against the brief and your plan.** Does this break a rule in the plan?
3. **Look at the real screen with seed data.** If Priya's totals look off, add them up by hand.
4. **Ask the AI to explain its own code.** It sometimes admits the bug in its explanation.

## How to log one (copy this format)

```
What I asked:   staleness function per stage
What AI gave:   compared createdAt to today
How I caught it: my "Lead, 3 days since last note → stale" test failed
What I changed: switched to lastActivityAt, re-ran tests, all pass
```

**Don't plant fake mistakes.** You'll get real ones, because AI almost always fumbles dates and boundaries. One or two real catches told clearly beat ten trivial ones.

## User · 2026-12-27 19:39 UTC

ok lets start waht do i need to do

> **Tool: Bash** — `for c in node npm git gh vercel neonctl; do printf "%s: " $c; (command -v $c >/dev/null && $c --version 2>/dev/null | head -1) || echo "not installed"; done; gh auth status 2>&1 | head -3; ls ~/Desktop/PersonalProjects 2>/dev/null | head`

<details><summary>result</summary>

```
node: v24.9.0
npm: 11.6.0
git: git version 2.50.1 (Apple Git-155)
gh: gh version 2.103.3 (2026-10-26)
vercel: not installed
neonctl: not installed
You are not logged into any GitHub hosts. To log in, run: gh auth login
Folder Organizer
Heat_Watch
Princeton DSA
Risk analyzer
swarm-cospeech
swarm-cospeech-architect-test
swarm-cospeech-context
swarm-cospeech-fall26
```
</details>

## Claude · 2026-12-27 19:39 UTC

Today is **prep only**. The 24-hour clock doesn't start until Monday at noon, when you write down the time. Today's goal is making sure deploying works, so it can't eat into your build time.

I checked your machine. Node, npm, git and GitHub CLI are installed. You still need to log in to GitHub and install the Vercel CLI.

## Step 1: Accounts (you do these, ~10 min)

You'll do the sign-ups yourself; I can't create accounts or type passwords for you.

1. **GitHub:** log in from the terminal:
   ```bash
   gh auth login
   ```
   Choose GitHub.com → HTTPS → log in with a web browser.

2. **Vercel:** sign up at vercel.com with "Continue with GitHub." Then install and log in:
   ```bash
   npm install -g vercel
   ```
   ```bash
   vercel login
   ```

3. **Neon (database):** sign up at neon.tech with GitHub, then create a project (name it `nw-preflight`, region US West). On its dashboard, find the **connection string** (it starts with `postgresql://`). **Don't paste it into this chat.** You'll put it in a `.env` file and in Vercel's settings.

## Step 2: Hello-world test (I build it, ~30 min)

After the accounts are set up, I'll make a tiny throwaway app in a **separate folder** (`~/Desktop/PersonalProjects/nw-preflight`), not the real challenge repo. It has:
- one page with a button that saves a row to Neon and shows how many rows exist
- a deploy to Vercel with the connection string as an env var
- a **redeploy**, to check that the rows are still there

If the rows survive the redeploy, hosting is solved for Monday. Write one line about it under hosting in the decision log.

## Step 3: Read the brief yourself (~15 min)

```bash
git clone https://github.com/manpow/intern-build-challenge.git ~/Desktop/PersonalProjects/nw-challenge-brief
```

Read `tracks/02-agent-pipeline.md` and skim the `templates/` folder.

## Monday morning, before noon

Skim [track2_build_plan.md](track2_build_plan.md), then start the clock at noon.

Tell me when the GitHub, Vercel and Neon accounts are ready, and I'll build the hello-world test.

## User · 2026-12-27 19:45 UTC

ok for thpse open ended questions what do we want. ive connected teh github and vercel

> **Tool: Bash** — `gh auth status 2>&1 | head -4; command -v vercel >/dev/null && vercel whoami 2>&1 | tail -1 || echo "vercel CLI not installed"`

<details><summary>result</summary>

```
github.com
  ✓ Logged in to github.com account jent16 (keyring)
  - Active account: true
  - Git operations protocol: https
> Run `vercel deploy --temporary` to create a temporary deployment you can claim later, or `vercel login` to log in.
```
</details>

## Claude · 2026-12-27 19:45 UTC

GitHub is connected (account `jent16`). Vercel's CLI is installed but **not logged in yet**. Run this and finish the browser step:

```bash
vercel login
```

Neon is still to do.

## The 4 open questions: what I'd answer

The brief left these open on purpose. Each answer comes with a one-line "why" you can paste into the decision log.

### 1. What are the stages?
**Lead → Evaluating → Offer Made → Negotiating → Under Contract → Closed, plus Dead**

**Why:** each stage is a point where *someone different has to act*:
- Lead: Daniel calls the seller.
- Evaluating: Daniel looks at the house.
- Offer Made: the seller decides.
- Negotiating: both sides go back and forth.
- Under Contract: inspections and title work.

If a stage doesn't change who acts next, it doesn't need to exist.

**Backward moves:** counteroffers (Negotiating → Offer Made) and failed inspections (Under Contract → Negotiating) really happen, so they're allowed. Everything else is forward only.

**Dead** needs a reason ("seller went with a cash buyer"). That way Priya learns *why* deals die, not just that they did.

### 2. When is a deal stale? Does it depend on the stage?
**Yes, it depends on the stage. Stale = days since the last activity, compared with that stage's limit.**

| Stage | Limit | Why |
|---|---|---|
| Lead | 2 days | Sellers call other buyers fast. A lead goes cold in days. |
| Evaluating | 5 days | Looking at a house and pulling numbers takes time. |
| Offer Made | 3 days | An offer nobody follows up on is an offer the seller forgets. |
| Negotiating | 3 days | Momentum matters, and silence kills deals here. |
| Under Contract | 7 days | Title and inspections set the pace, but a week of silence is risky. |

**Stale vs closing soon:** they're different problems, so they're shown separately. The brief itself contrasts "no activity for 10 days" with "closing tomorrow."

### 3. What does Daniel see first in the morning?
**A "Today" list above the board, in this order:**
1. 🔴 **Overdue follow-ups.** He promised someone something and missed it. This is the slipping the brief describes.
2. 🟠 **Stale deals.** Nobody promised anything, but the deal is quietly going cold.
3. 🔵 **Closing this week.** Good news, but these need prep.

**Why:** it passes the "knows his day in 30 seconds with coffee" test. The full board by stage sits below it for everything else.

### 4. What does Priya actually need?
**A dashboard she checks, not alerts.**
- Count and $ value per stage: "how big is the pipeline?"
- A **stuck deals** list: days in stage vs the limit, worst first, with the agent's name. This is her "where is it stuck?"
- Per-deal history, so "what happened on this deal?" is answered without asking Daniel.
- A filter by agent.

**Why not alerts:** her problem is *having to ask*. A dashboard that already has the answer solves that. Alerts add noise plus email/SMS setup, so they go on the cut list as "next step."

**What else differs by role:**
- Daniel edits only **his** deals.
- Priya sees **all** agents' deals and is **read-only**. She manages people, not deals, and read-only means one fewer set of edit permissions to get wrong.

Are you OK with Priya being read-only, or should she be able to leave notes on deals?

## User · 2026-12-27 19:49 UTC

let her add some notes but it should mention that its from her

> **Tool: Edit** — `/Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/track2_build_plan.md`

> **Tool: Edit** — `/Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/track2_build_plan.md`

<details><summary>result</summary>

```
The file /Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/track2_build_plan.md has been updated successfully. (file state is current in your context — no need to Read it back)
```
</details>

<details><summary>result</summary>

```
The file /Users/justintan/Documents/resume-kit/output/new-western/software-dev-intern-2027/track2_build_plan.md has been updated successfully. (file state is current in your context — no need to Read it back)
```
</details>

## Claude · 2026-12-27 19:49 UTC

I updated [track2_build_plan.md](track2_build_plan.md) so Priya can add notes. Her notes say **"Priya (Manager)"** in the deal history and get their own badge, so Daniel can tell they're from her. She still can't move stages or set next steps.

I also decided one thing you might not have thought of: **Priya's notes don't count as activity on the deal.** "Stale" means Daniel hasn't worked the deal. If she writes "any update?" on a stale deal and that counted, the deal would stop looking stale. Her note would hide the exact problem she's asking about. That's a good one for the decision log and the video ("one decision I'm proud of").

The plan now has a roles table plus two tests for this:
- a manager note doesn't reset staleness, but an agent note does
- a manager can't move stages

Two setup steps are left before the test deploy:
1. Run `vercel login`.
2. Create the Neon project and copy its connection string. Don't paste the string here.

Tell me when both are done, and I'll build the hello-world persistence test.

## User · 2026-12-27 19:53 UTC

what is the neon project

## Claude · 2026-12-27 19:53 UTC

Neon is a company that **hosts a database for you online**, free. A "project" is just Neon's word for one database you create there.

## Why you need it

Your app has two parts that live in different places:

| Part | What it does | Where it lives |
|---|---|---|
| The website (code + screens) | What Daniel and Priya see and click | **Vercel** |
| The data (deals, notes, history) | What gets saved when they click | **Neon** |

Vercel is great at running websites, but it **throws away any saved files every time you redeploy**. If you saved deals to a file on Vercel, they'd vanish on the next deploy, and you'd fail the "data survives a redeploy" rule.

Neon keeps the data on its own servers, separate from Vercel. Redeploying the website doesn't touch it. Your website connects to Neon using a **connection string**, basically an address plus a password in one line.

## How to set it up (~5 min)

1. Go to **neon.tech** → Sign up → **Continue with GitHub**.
2. It asks you to create a project:
   - **Name:** `nw-preflight` (this is just the test one; you'll make a fresh one Monday)
   - **Postgres version:** leave the default
   - **Region:** AWS US West (Oregon), close to Vercel's default servers
3. Click **Create**.
4. On the dashboard, click **Connect**. You'll see a line starting with `postgresql://...`. That's the connection string.

**Keep that string private.** Don't paste it in chat or commit it to GitHub. When we build the test, I'll tell you exactly where to put it: a local `.env` file and Vercel's settings.

Tell me once the Neon project is created and `vercel login` is done.

## User · 2026-12-27 19:54 UTC

Help me install the connector or plugin for Neon and then use it to start working with branch br-dawn-fog-bfcoxszv of my Neon project fragrant-hat-97268893 in organization org-nameless-snow-62531753. Note: you may need to refresh the chat session or browser after sign-in.

> **Tool: SearchPlugins** — `{"keywords": ["neon", "postgres", "database"]}`

> **Tool: ToolSearch** — `select:mcp__mcp-registry__search_mcp_registry,mcp__mcp-registry__suggest_connectors`

<details><summary>result</summary>

```
{"results":[{"id":"plugin_01PzohaLKxE7AHQRVaB3D76q","name":"f204c8c5-e0ff-4c8d-a81d-d14ea6a4e154","display_name":"neon","description":"Manage your Neon backend with the Neon agent skills and the Neon MCP Server: Lakebase Postgres, Managed Better Auth, Realtime, Object Storage, Functions, the Data API, and AI Gateway","enabled":false,"presents_as":null,"installation_preference":"available","created_at":"2026-09-24T20:16:34.087918Z","updated_at":"2026-12-02T15:47:02.656776Z","partition_by":"marketplace","marketplace_id":"marketplace_01VNB7JgJyYTuJiDfXSABKm3","marketplace_name":"anthropic-plugin-directory","marketplace_display_name":"Anthropic Directory","marketplace_kind":"other_catalog","author":{"name":"Neon","email":null,"url":null},"publisher":{"tier":"partner","name":"neondatabase","basis":"directory_review"},"content_scan":null,"components":[{"type":"skill","name":"f204c8c5-e0ff-4c8d-a81d-d14ea6a4e154:neon","description":null,"origin":null},{"type":"skill","name":"f204c8c5-e0ff-4c8d-a81d-d14ea6a4e154:neon-ai-gateway","description":null,"origin":null},{"type":"skill","name":"f204c8c5-e0ff-4c8d-a81d-d14ea6a4e154:neon-auth","description":null,"origin":null},{"type":"skill","name":
… [22215 more chars]
```
</details>

> **Tool: SuggestPluginInstall** — `{"contextLabel": "For your Neon database", "plugins": [{"pluginId": "plugin_01PzohaLKxE7AHQRVaB3D76q", "pluginName": "neon", "description": "Manage your Neon backend with the Neon agent skills and the Neon MCP Server: Lakebase Postgres, Managed Better Auth, Realtime, Object Storage, Functions, the D`

<details><summary>result</summary>

```
{"contextLabel":"For your Neon database","plugins":[{"pluginId":"plugin_01PzohaLKxE7AHQRVaB3D76q","pluginName":"neon","description":"Manage your Neon backend with the Neon agent skills and the Neon MCP Server: Lakebase Postgres, Managed Better Auth, Realtime, Object Storage, Functions, the Data API, and AI Gateway"}],"note":"Plugin card rendered. The user enables the plugin out of band — call ListPlugins on follow-up to discover what was actually installed.","trigger":"user_asked"}
```
</details>

## Claude · 2026-12-27 19:54 UTC

I found Neon's official plugin (published by Neon). Click **Add** on the card above, then sign in to Neon in the browser window that opens.

Once you're signed in:
1. You may need to **start a new chat or refresh the session**, so the Neon tools load here.
2. Send me a message like "Neon's connected". I'll check the tools loaded, then connect to branch `br-dawn-fog-bfcoxszv` in project `fragrant-hat-97268893` and confirm I can see it.

That branch is the one we'll use for the hello-world test: write a row, redeploy, check the row is still there. It's still prep, so Monday's clock doesn't start. We can also get the connection string straight from the plugin, so you won't need to copy it by hand, and it won't go into chat or the repo.

While you wait, you can run `vercel login` if you haven't yet.

## User · 2026-12-27 19:57 UTC

how d i start a new session but keep the data

> **Tool: Write** — `/Users/justintan/.claude/projects/-Users-justintan-Documents-resume-kit-output-new-western-software-dev-intern-2027/memory/nw-build-challenge.md`

<details><summary>result</summary>

```
File created successfully at: /Users/justintan/.claude/projects/-Users-justintan-Documents-resume-kit-output-new-western-software-dev-intern-2027/memory/nw-build-challenge.md (file state is current in your context — no need to Read it back)
```
</details>

> **Tool: Write** — `/Users/justintan/.claude/projects/-Users-justintan-Documents-resume-kit-output-new-western-software-dev-intern-2027/memory/MEMORY.md`

<details><summary>result</summary>

```
File created successfully at: /Users/justintan/.claude/projects/-Users-justintan-Documents-resume-kit-output-new-western-software-dev-intern-2027/memory/MEMORY.md (file state is current in your context — no need to Read it back)
```
</details>

## Claude · 2026-12-27 19:58 UTC

Nothing is lost if you start a new session. The important things are saved as files on your computer, not only in this chat:

- **[track2_build_plan.md](track2_build_plan.md):** the full plan (rules, screens, tests, checkpoints, cut list)
- **`challenge_handoff.md`:** your original notes
- **A memory note I just saved for this folder.** It covers your start time, the stack, the Priya-notes decision, where prep stands, and your Neon project/branch IDs. A new session opened in this folder reads it automatically.

**Try this first:** you may not need a new session. After you add the plugin and sign in to Neon, just reply "done" here. I'll check whether the Neon tools showed up.

**If they don't show up**, start a new session:
1. Click **New session** in the sidebar.
2. Pick the same folder: `software-dev-intern-2027` (in Documents → resume-kit → output → new-western).
3. Type something like: *"Continue the NW challenge prep. Neon plugin is connected; connect to my pre-flight branch and build the hello-world test."*

The new session won't have this chat's word-for-word history, but it'll have the plan file and the memory note, which hold everything it needs.

**For the AI-history requirement:** this chat counts as AI history too, since it's where you planned. Before you leave it, save a copy into the repo's `ai-history/` folder later. In the desktop app, use the session's menu to export or copy the transcript. Or ask me before switching and I'll export it to a file.
