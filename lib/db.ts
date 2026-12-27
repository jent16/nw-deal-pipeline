import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import properties from "../data/properties.json";
import { buildSeed, type Property } from "./seed";

export function sql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  return neon(url);
}

function schemaStatements(): string[] {
  const text = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
  return text
    .split("\n")
    .filter((line) => !line.trim().startsWith("--"))
    .join("\n")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

export async function migrate() {
  const db = sql();
  for (const stmt of schemaStatements()) await db.query(stmt);
}

/** Wipe and re-seed in one transaction, with dates relative to `today`. */
export async function resetDemoData(today: string) {
  await migrate();
  const db = sql();
  const seed = buildSeed(properties as Property[], today);
  await db.transaction([
    db`TRUNCATE activity, deals, agents RESTART IDENTITY CASCADE`,
    db`INSERT INTO agents SELECT * FROM json_populate_recordset(null::agents, ${JSON.stringify(seed.agents)})`,
    db`INSERT INTO deals SELECT * FROM json_populate_recordset(null::deals, ${JSON.stringify(seed.deals)})`,
    db`INSERT INTO activity (deal_id, actor_name, actor_role, type, from_stage, to_stage, text, created_at)
       SELECT deal_id, actor_name, actor_role, type, from_stage, to_stage, text, created_at
       FROM json_populate_recordset(null::activity, ${JSON.stringify(seed.activity)})`,
  ]);
  return { deals: seed.deals.length, activity: seed.activity.length };
}
