// npm run seed: creates tables if needed and loads demo data relative to today.
import { resetDemoData, sql } from "../lib/db";
import { APP_TIME_ZONE, toDay } from "../lib/rules";

async function main() {
  const today = toDay(new Date());
  const counts = await resetDemoData(today);
  const byStage = await sql()`SELECT stage, count(*)::int AS n FROM deals GROUP BY stage ORDER BY stage`;
  console.log(`Seeded ${counts.deals} deals, ${counts.activity} activity rows, today = ${today} (${APP_TIME_ZONE})`);
  console.table(byStage);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
