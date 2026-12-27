// Builds demo data from data/properties.json with every date relative to `today`,
// so the demo shows stale and overdue deals whenever someone opens it.
// Pure: no database, no clock. The caller passes `today`.

import { addDays, type Stage } from "./rules";

export type Property = {
  id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  property_type: string;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  list_price: number;
};

export type AgentRow = { id: number; name: string };

export type DealRow = {
  id: number;
  agent_id: number;
  property_id: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  property_type: string;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  list_price: number;
  seller_name: string;
  stage: Stage;
  next_step_text: string | null;
  next_step_date: string | null;
  expected_close_date: string | null;
  dead_reason: string | null;
  last_activity_at: string;
  stage_entered_at: string;
  created_at: string;
};

export type ActivityRow = {
  deal_id: number;
  actor_name: string;
  actor_role: "agent" | "manager";
  type: "created" | "stage_change" | "note" | "next_step";
  from_stage: Stage | null;
  to_stage: Stage | null;
  text: string | null;
  created_at: string;
};

export const MANAGER_NAME = "Priya";

export const AGENTS: AgentRow[] = [
  { id: 1, name: "Daniel" },
  { id: 2, name: "Marcus" },
  { id: 3, name: "Alicia" },
];

type Spec = {
  agent: number;
  seller: string;
  stage: Stage;
  quiet: number; // days since the agent last touched it
  next?: [text: string, inDays: number];
  close?: number; // expected close, days from today
  diedFrom?: Stage;
  deadReason?: string;
  lastNote?: string;
  managerNote?: [text: string, daysAgo: number];
};

// One spec per property, in order P001..P030. Daniel has the first 15.
const SPECS: Spec[] = [
  // ---- Daniel ----
  { agent: 1, seller: "Rosa Delgado", stage: "Lead", quiet: 0, next: ["Call Rosa to set up a walkthrough", 1], lastNote: "Inbound from mailer. Inherited the house, wants a quick sale." },
  { agent: 1, seller: "Gary Whitfield", stage: "Lead", quiet: 4, lastNote: "Left voicemail. Says the roof leaks." },
  { agent: 1, seller: "Tamika Brooks", stage: "Evaluating", quiet: 2, next: ["Get a repair bid from the contractor", 2], lastNote: "Walked it. Kitchen and HVAC need work." },
  { agent: 1, seller: "Howard Lin", stage: "Evaluating", quiet: 8, next: ["Send comps to the investor", -3], lastNote: "Pulled 4 comps, need to send." },
  { agent: 1, seller: "Denise Carter", stage: "Evaluating", quiet: 7, next: ["Second walkthrough with the contractor", 3], lastNote: "Foundation question. Waiting on contractor's schedule." },
  { agent: 1, seller: "Victor Ramos", stage: "Offer Made", quiet: 1, next: ["Follow up on the offer", -2], lastNote: "Offer sent at list minus 8%." },
  { agent: 1, seller: "Ellen Park", stage: "Offer Made", quiet: 5, next: ["Check if Ellen talked to her sister", 1], lastNote: "Co-owner sister has to sign off." },
  { agent: 1, seller: "Marcus Bell", stage: "Negotiating", quiet: 1, next: ["Answer the counteroffer", 0], lastNote: "Seller countered $6k higher." },
  { agent: 1, seller: "Janet Okafor", stage: "Negotiating", quiet: 2, next: ["Send revised counter", -1], lastNote: "Wants closing costs covered." },
  { agent: 1, seller: "Robert Haynes", stage: "Under Contract", quiet: 2, close: 3, next: ["Confirm the title company has everything", 1], lastNote: "Inspection clean. Appraisal ordered." },
  { agent: 1, seller: "Linda Moreau", stage: "Under Contract", quiet: 9, close: 6, next: ["Chase the appraisal", 2], lastNote: "Appraisal ordered.", managerNote: ["Any update on the appraisal? Close is next week.", 2] },
  { agent: 1, seller: "Samuel Grant", stage: "Under Contract", quiet: 3, close: 20, next: ["Review the inspection report", -4], lastNote: "Inspection done, report pending." },
  { agent: 1, seller: "Grace Nguyen", stage: "Under Contract", quiet: 1, close: 1, next: ["Final walkthrough", 0], lastNote: "Funds confirmed. Walkthrough set." },
  { agent: 1, seller: "Walter Price", stage: "Closed", quiet: 10, lastNote: "Closed. Keys handed over." },
  { agent: 1, seller: "Monica Shaw", stage: "Dead", quiet: 6, diedFrom: "Offer Made", deadReason: "Seller decided to list with a retail agent." },
  // ---- Marcus ----
  { agent: 2, seller: "Kevin Doyle", stage: "Lead", quiet: 1, next: ["Call back after 5pm", 2] },
  { agent: 2, seller: "Patricia Young", stage: "Evaluating", quiet: 12, lastNote: "Tenant in place, need access." },
  { agent: 2, seller: "Henry Adams", stage: "Offer Made", quiet: 2, next: ["Follow up on the offer", 1] },
  { agent: 2, seller: "Olivia Turner", stage: "Negotiating", quiet: 6, next: ["Send the counter", -5], lastNote: "Seller wants 45-day close." },
  { agent: 2, seller: "Brian Foster", stage: "Under Contract", quiet: 2, close: 5, next: ["Schedule closing", 1] },
  { agent: 2, seller: "Sandra Lee", stage: "Closed", quiet: 20 },
  { agent: 2, seller: "Thomas Reed", stage: "Dead", quiet: 15, diedFrom: "Under Contract", deadReason: "Title search found an unresolved lien." },
  { agent: 2, seller: "Angela Ruiz", stage: "Lead", quiet: 3, next: ["Text Angela a time to visit", 1] },
  // ---- Alicia ----
  { agent: 3, seller: "Diane Wallace", stage: "Evaluating", quiet: 1, next: ["Pull comps", 3] },
  { agent: 3, seller: "Frank Morales", stage: "Offer Made", quiet: 4, lastNote: "Offer sent. No reply yet." },
  { agent: 3, seller: "Nancy Hill", stage: "Negotiating", quiet: 0, next: ["Call about repair credit", 2] },
  { agent: 3, seller: "Raymond Cole", stage: "Under Contract", quiet: 10, close: -2, next: ["Get the HOA documents", 1], lastNote: "Lender still waiting on the HOA documents." },
  { agent: 3, seller: "Karen Ward", stage: "Dead", quiet: 4, diedFrom: "Under Contract", deadReason: "Inspection found foundation damage and the buyer walked." },
  { agent: 3, seller: "Steven Price", stage: "Closed", quiet: 30 },
  { agent: 3, seller: "Laura Bennett", stage: "Lead", quiet: 0, next: ["First call", 1] },
];

const FORWARD: Stage[] = ["Lead", "Evaluating", "Offer Made", "Negotiating", "Under Contract", "Closed"];

/** Stages the deal went through, in order, ending at its current stage. */
function pathTo(spec: Spec): Stage[] {
  if (spec.stage === "Dead") {
    const upTo = FORWARD.slice(0, FORWARD.indexOf(spec.diedFrom ?? "Lead") + 1);
    return [...upTo, "Dead"];
  }
  return FORWARD.slice(0, FORWARD.indexOf(spec.stage) + 1);
}

/** Midday Central time on a given calendar day, so the day never shifts by time zone. */
function middayOn(day: string, hourOffset = 0): string {
  const d = new Date(`${day}T18:00:00Z`);
  d.setUTCHours(d.getUTCHours() + hourOffset);
  return d.toISOString();
}

const STEP_GAP_DAYS = 3;
const SETTLE_DAYS = 2;
const minDay = (a: string, b: string) => (a < b ? a : b);
const maxDay = (a: string, b: string) => (a > b ? a : b);

export function buildSeed(properties: Property[], today: string) {
  if (properties.length < SPECS.length) throw new Error(`Need ${SPECS.length} properties, got ${properties.length}`);

  const deals: DealRow[] = [];
  const activity: ActivityRow[] = [];

  SPECS.forEach((spec, i) => {
    const p = properties[i];
    const id = i + 1;
    const agent = AGENTS.find((a) => a.id === spec.agent)!;
    const path = pathTo(spec);

    // Lay the stage changes out backwards. A live deal with follow-up work entered its
    // stage a couple of days before that work, so "days in stage" and "days quiet" differ.
    const lastDay = addDays(today, -spec.quiet);
    const live = spec.stage !== "Closed" && spec.stage !== "Dead";
    const stageEntryDay = live && spec.lastNote ? addDays(lastDay, -SETTLE_DAYS) : lastDay;
    const stageDays = path.map((_, k) => addDays(stageEntryDay, -(path.length - 1 - k) * STEP_GAP_DAYS));
    const log = (row: Omit<ActivityRow, "deal_id">) => activity.push({ deal_id: id, ...row });
    const byAgent = { actor_name: agent.name, actor_role: "agent" as const };

    log({ ...byAgent, type: "created", from_stage: null, to_stage: "Lead", text: `New lead: ${spec.seller}`, created_at: middayOn(stageDays[0], -2) });
    for (let k = 1; k < path.length; k++) {
      log({
        ...byAgent,
        type: "stage_change",
        from_stage: path[k - 1],
        to_stage: path[k],
        text: path[k] === "Dead" ? spec.deadReason! : null,
        created_at: middayOn(stageDays[k], -1),
      });
    }
    if (spec.next) {
      // Set on the due date at the latest (the app refuses past due dates), never before the stage began.
      const due = addDays(today, spec.next[1]);
      const setOn = maxDay(stageEntryDay, minDay(lastDay, due));
      log({ ...byAgent, type: "next_step", from_stage: null, to_stage: null, text: `${spec.next[0]} (due ${due})`, created_at: middayOn(setOn, 0) });
    }
    if (spec.lastNote) {
      log({ ...byAgent, type: "note", from_stage: null, to_stage: null, text: spec.lastNote, created_at: middayOn(lastDay, 1) });
    }
    if (spec.managerNote) {
      log({ actor_name: MANAGER_NAME, actor_role: "manager", type: "note", from_stage: null, to_stage: null, text: spec.managerNote[0], created_at: middayOn(addDays(today, -spec.managerNote[1]), 0) });
    }

    const agentEvents = activity.filter((a) => a.deal_id === id && a.actor_role === "agent");
    const lastAgentAt = agentEvents.map((a) => a.created_at).sort().at(-1)!;
    const lastStageAt = agentEvents.filter((a) => a.type !== "note" && a.type !== "next_step").map((a) => a.created_at).sort().at(-1)!;

    deals.push({
      id,
      agent_id: agent.id,
      property_id: p.id,
      address: p.address,
      city: p.city,
      state: p.state,
      zip: p.zip,
      property_type: p.property_type,
      beds: p.beds,
      baths: p.baths,
      sqft: p.sqft,
      list_price: Math.round(p.list_price),
      seller_name: spec.seller,
      stage: spec.stage,
      next_step_text: spec.next?.[0] ?? null,
      next_step_date: spec.next ? addDays(today, spec.next[1]) : null,
      // A closed deal's close date is the day it closed.
      expected_close_date: spec.close !== undefined ? addDays(today, spec.close) : spec.stage === "Closed" ? lastDay : null,
      dead_reason: spec.deadReason ?? null,
      last_activity_at: lastAgentAt,
      stage_entered_at: lastStageAt,
      created_at: middayOn(stageDays[0], -2),
    });
  });

  return { agents: AGENTS, deals, activity };
}
