import { sql } from "./db";
import { toDay, type DealTiming, type Role, type Stage } from "./rules";

export type Deal = DealTiming & {
  id: number;
  agentId: number;
  agentName: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  propertyType: string;
  beds: number | null;
  baths: number | null;
  sqft: number | null;
  listPrice: number;
  sellerName: string;
  nextStepText: string | null;
  deadReason: string | null;
  stageEnteredDate: string;
  /** Newest manager note the agent hasn't acted on since (newer than his last activity). */
  managerNote: { text: string; at: string } | null;
};

export type Activity = {
  id: number;
  actorName: string;
  actorRole: Role;
  type: "created" | "stage_change" | "note" | "next_step";
  fromStage: Stage | null;
  toStage: Stage | null;
  text: string | null;
  at: string;
};

type DealRow = {
  id: number;
  agent_id: number;
  agent_name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  property_type: string;
  beds: number | null;
  baths: string | number | null;
  sqft: number | null;
  list_price: number;
  seller_name: string;
  stage: Stage;
  next_step_text: string | null;
  next_step_date: string | null;
  expected_close_date: string | null;
  dead_reason: string | null;
  last_activity_at: string | Date;
  stage_entered_at: string | Date;
  mn_text: string | null;
  mn_at: string | Date | null;
};

const iso = (v: string | Date) => new Date(v).toISOString();

function toDeal(r: DealRow): Deal {
  return {
    id: r.id,
    agentId: r.agent_id,
    agentName: r.agent_name,
    address: r.address,
    city: r.city,
    state: r.state,
    zip: r.zip,
    propertyType: r.property_type,
    beds: r.beds,
    baths: r.baths === null ? null : Number(r.baths),
    sqft: r.sqft,
    listPrice: Number(r.list_price),
    sellerName: r.seller_name,
    stage: r.stage,
    nextStepText: r.next_step_text,
    nextStepDate: r.next_step_date,
    expectedCloseDate: r.expected_close_date,
    deadReason: r.dead_reason,
    lastActivityDate: toDay(new Date(r.last_activity_at)),
    stageEnteredDate: toDay(new Date(r.stage_entered_at)),
    managerNote: r.mn_text && r.mn_at ? { text: r.mn_text, at: iso(r.mn_at) } : null,
  };
}

/** All deals, or one agent's. Dates come back as text so they stay calendar days. */
export async function getDeals(agentId: number | null = null): Promise<Deal[]> {
  const rows = (await sql()`
    SELECT d.id, d.agent_id, a.name AS agent_name, d.address, d.city, d.state, d.zip, d.property_type,
           d.beds, d.baths, d.sqft, d.list_price, d.seller_name, d.stage, d.next_step_text,
           d.next_step_date::text AS next_step_date, d.expected_close_date::text AS expected_close_date,
           d.dead_reason, d.last_activity_at, d.stage_entered_at, mn.text AS mn_text, mn.created_at AS mn_at
    FROM deals d
    JOIN agents a ON a.id = d.agent_id
    LEFT JOIN LATERAL (
      SELECT text, created_at FROM activity
      WHERE deal_id = d.id AND actor_role = 'manager' AND type = 'note' AND created_at > d.last_activity_at
      ORDER BY created_at DESC LIMIT 1
    ) mn ON true
    WHERE (${agentId}::int IS NULL OR d.agent_id = ${agentId}::int)
    ORDER BY d.id`) as DealRow[];
  return rows.map(toDeal);
}

export async function getDeal(id: number): Promise<Deal | null> {
  const all = await getDeals();
  return all.find((d) => d.id === id) ?? null;
}

export async function getActivity(dealId: number): Promise<Activity[]> {
  const rows = (await sql()`
    SELECT id, actor_name, actor_role, type, from_stage, to_stage, text, created_at
    FROM activity WHERE deal_id = ${dealId} ORDER BY created_at DESC, id DESC`) as {
    id: number; actor_name: string; actor_role: Role; type: Activity["type"];
    from_stage: Stage | null; to_stage: Stage | null; text: string | null; created_at: string | Date;
  }[];
  return rows.map((r) => ({
    id: r.id,
    actorName: r.actor_name,
    actorRole: r.actor_role,
    type: r.type,
    fromStage: r.from_stage,
    toStage: r.to_stage,
    text: r.text,
    at: iso(r.created_at),
  }));
}

export async function getAgents(): Promise<{ id: number; name: string }[]> {
  return (await sql()`SELECT id, name FROM agents ORDER BY id`) as { id: number; name: string }[];
}
