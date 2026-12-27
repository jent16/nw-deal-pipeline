// npm run db:check: reads deals back from the database and runs them through the rules,
// to prove dates survive the round trip (timestamptz/date -> calendar day).
import { sql } from "../lib/db";
import { attentionOf, toDay, type Stage } from "../lib/rules";

async function main() {
  const db = sql();
  const today = toDay(new Date());
  const rows = (await db`
    SELECT d.id, a.name AS agent, d.stage, d.last_activity_at,
           d.next_step_date::text AS next_step_date, d.expected_close_date::text AS expected_close_date
    FROM deals d JOIN agents a ON a.id = d.agent_id ORDER BY d.id`) as {
    id: number; agent: string; stage: Stage; last_activity_at: string | Date;
    next_step_date: string | null; expected_close_date: string | null;
  }[];
  const tally: Record<string, Record<string, number>> = {};
  for (const r of rows) {
    const att = attentionOf(
      { id: r.id, stage: r.stage, lastActivityDate: toDay(new Date(r.last_activity_at)), nextStepDate: r.next_step_date, expectedCloseDate: r.expected_close_date },
      today,
    );
    (tally[r.agent] ??= {})[att] = (tally[r.agent][att] ?? 0) + 1;
  }
  console.log(`today = ${today}`);
  console.table(tally);

  // The database itself must refuse a Dead deal with no reason.
  try {
    await db`UPDATE deals SET stage = 'Dead', dead_reason = NULL WHERE id = 1`;
    console.log("FAIL: database accepted a Dead deal with no reason");
    process.exitCode = 1;
  } catch {
    console.log("OK: database rejects Dead without a reason");
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
