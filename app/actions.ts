"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { resetDemoData, sql } from "@/lib/db";
import { STAGES, canDo, daysBetween, isTerminal, lastActivityAfter, toDay, validateMove, type Stage } from "@/lib/rules";
import { VIEWERS, VIEWER_COOKIE, getViewer, type Viewer } from "@/lib/viewer";

export type ActionState = { error?: string; ok?: string };

// Server Actions can be called with a raw POST, so every one re-checks who is
// asking and whether they may touch this deal. The UI hiding a button is not enough.

async function loadDealFor(viewer: Viewer, dealId: number) {
  if (!Number.isInteger(dealId)) return { error: "Unknown deal." } as const;
  const [deal] = (await sql()`SELECT id, agent_id, stage FROM deals WHERE id = ${dealId}`) as {
    id: number; agent_id: number; stage: Stage;
  }[];
  if (!deal) return { error: "Unknown deal." } as const;
  if (viewer.role === "agent" && deal.agent_id !== viewer.agentId) return { error: "That deal belongs to another agent." } as const;
  return { deal } as const;
}

function done(dealId: number, ok: string): ActionState {
  revalidatePath("/");
  revalidatePath(`/deals/${dealId}`);
  return { ok };
}

export async function moveStage(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  const dealId = Number(form.get("dealId"));
  const to = String(form.get("to") ?? "") as Stage;
  const reason = String(form.get("reason") ?? "").trim() || null;
  if (!STAGES.includes(to)) return { error: "Pick a stage." };

  const found = await loadDealFor(viewer, dealId);
  if ("error" in found) return { error: found.error };
  const from = found.deal.stage;

  const closeDate = String(form.get("closeDate") ?? "") || null;
  const today = toDay(new Date());
  const check = validateMove({ from, to, role: viewer.role, reason, closeDate, today });
  if (!check.ok) return { error: check.error };

  const db = sql();
  const now = new Date().toISOString();
  // Under Contract sets the expected close date; Closed records the day it actually closed.
  const newClose = to === "Under Contract" ? closeDate : to === "Closed" ? today : null;
  const note =
    to === "Dead" ? reason
    : from === "Dead" ? `Reopened${reason ? `: ${reason}` : ""}`
    : to === "Under Contract" ? `Expected to close ${closeDate}`
    : reason;
  // `AND stage = from` stops a double-submit or a stale tab from applying a move twice.
  const [updated] = await db.transaction([
    db`UPDATE deals SET
         stage = ${to},
         stage_entered_at = ${now},
         last_activity_at = ${now},
         dead_reason = ${to === "Dead" ? reason : null},
         expected_close_date = COALESCE(${newClose}::date, expected_close_date),
         next_step_text = CASE WHEN ${isTerminal(to)} THEN NULL ELSE next_step_text END,
         next_step_date = CASE WHEN ${isTerminal(to)} THEN NULL ELSE next_step_date END
       WHERE id = ${dealId} AND stage = ${from}
       RETURNING id`,
    db`INSERT INTO activity (deal_id, actor_name, actor_role, type, from_stage, to_stage, text, created_at)
       SELECT ${dealId}, ${viewer.name}, ${viewer.role}, 'stage_change', ${from}, ${to}, ${note}, ${now}
       WHERE EXISTS (SELECT 1 FROM deals WHERE id = ${dealId} AND stage = ${to} AND stage_entered_at = ${now})`,
  ]);
  if (updated.length === 0) return { error: "This deal changed in another tab. Reload and try again." };
  return done(dealId, `Moved to ${to}.`);
}

export async function addNote(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  const dealId = Number(form.get("dealId"));
  const text = String(form.get("text") ?? "").trim();
  if (!canDo(viewer.role, "note")) return { error: "You can't add notes." };
  if (!text) return { error: "Write something first." };
  if (text.length > 2000) return { error: "Keep notes under 2,000 characters." };

  const found = await loadDealFor(viewer, dealId);
  if ("error" in found) return { error: found.error };

  const db = sql();
  const now = new Date();
  const [{ last_activity_at }] = (await db`SELECT last_activity_at FROM deals WHERE id = ${dealId}`) as {
    last_activity_at: string | Date;
  }[];
  // Only the agent's own work resets staleness (see rules.ts).
  const nextLast = lastActivityAfter(viewer.role, new Date(last_activity_at), now).toISOString();
  await db.transaction([
    db`INSERT INTO activity (deal_id, actor_name, actor_role, type, text, created_at)
       VALUES (${dealId}, ${viewer.name}, ${viewer.role}, 'note', ${text}, ${now.toISOString()})`,
    db`UPDATE deals SET last_activity_at = ${nextLast} WHERE id = ${dealId}`,
  ]);
  return done(dealId, "Note added.");
}

export async function setNextStep(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await getViewer();
  const dealId = Number(form.get("dealId"));
  const text = String(form.get("text") ?? "").trim();
  const date = String(form.get("date") ?? "");
  if (!canDo(viewer.role, "nextStep")) return { error: "Only the deal's agent can set next steps." };
  if (!text) return { error: "Say what the next step is." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Pick a due date." };
  const today = toDay(new Date());
  if (daysBetween(today, date) < 0) return { error: "The due date can't be in the past." };

  const found = await loadDealFor(viewer, dealId);
  if ("error" in found) return { error: found.error };
  if (isTerminal(found.deal.stage)) return { error: `A ${found.deal.stage} deal doesn't need a next step.` };

  const db = sql();
  const now = new Date().toISOString();
  await db.transaction([
    db`UPDATE deals SET next_step_text = ${text}, next_step_date = ${date}::date, last_activity_at = ${now} WHERE id = ${dealId}`,
    db`INSERT INTO activity (deal_id, actor_name, actor_role, type, text, created_at)
       VALUES (${dealId}, ${viewer.name}, ${viewer.role}, 'next_step', ${`${text} (due ${date})`}, ${now})`,
  ]);
  return done(dealId, "Next step saved.");
}

export async function switchViewer(form: FormData) {
  const key = String(form.get("viewer") ?? "");
  if (!VIEWERS[key]) return;
  (await cookies()).set(VIEWER_COOKIE, key, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 30 });
  redirect("/");
}

export async function resetDemo() {
  await resetDemoData(toDay(new Date()));
  revalidatePath("/", "layout");
  redirect("/");
}
