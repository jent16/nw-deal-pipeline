import { describe, expect, it } from "vitest";
import properties from "../data/properties.json";
import { attentionOf, canMove, isClosingThisWeek, isOverdue, isStale, toDay, type DealTiming } from "./rules";
import { buildSeed, type DealRow, type Property } from "./seed";

const TODAY = "2026-12-27";
const seed = buildSeed(properties as Property[], TODAY);

const timing = (d: DealRow): DealTiming => ({
  id: d.id,
  stage: d.stage,
  lastActivityDate: toDay(new Date(d.last_activity_at)),
  nextStepDate: d.next_step_date,
  expectedCloseDate: d.expected_close_date,
});
const all = seed.deals.map(timing);
const daniel = seed.deals.filter((d) => d.agent_id === 1).map(timing);

describe("seed data", () => {
  it("uses all 30 properties across 3 agents, 15 for Daniel", () => {
    expect(seed.deals).toHaveLength(30);
    expect(new Set(seed.deals.map((d) => d.property_id)).size).toBe(30);
    expect(daniel).toHaveLength(15);
  });

  it("has the mix the demo needs (counted with the real rules)", () => {
    expect(all.filter((d) => isStale(d, TODAY)).length).toBeGreaterThanOrEqual(5);
    expect(all.filter((d) => isOverdue(d, TODAY)).length).toBeGreaterThanOrEqual(4);
    const dead = seed.deals.filter((d) => d.stage === "Dead");
    expect(dead.length).toBeGreaterThanOrEqual(3);
    expect(dead.length).toBeLessThanOrEqual(4);
    const closing = all.filter((d) => isClosingThisWeek(d, TODAY)).length;
    expect(closing).toBeGreaterThanOrEqual(2);
    expect(all.filter((d) => attentionOf(d, TODAY) === "none").length).toBeGreaterThanOrEqual(5);
  });

  it("gives Daniel a morning with every kind of problem", () => {
    const kinds = new Set(daniel.map((d) => attentionOf(d, TODAY)));
    expect(kinds).toEqual(new Set(["overdue", "stale", "closing", "none"]));
  });

  it("every Dead deal has a reason", () => {
    for (const d of seed.deals.filter((d) => d.stage === "Dead")) expect(d.dead_reason?.trim()).toBeTruthy();
  });

  it("each deal's history only uses legal moves and ends at its current stage", () => {
    for (const d of seed.deals) {
      const moves = seed.activity
        .filter((a) => a.deal_id === d.id && a.type === "stage_change")
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
      let at = "Lead" as DealRow["stage"];
      for (const m of moves) {
        expect(m.from_stage).toBe(at);
        expect(canMove(m.from_stage!, m.to_stage!)).toBe(true);
        at = m.to_stage!;
      }
      expect(at).toBe(d.stage);
    }
  });

  it("last_activity_at is the latest AGENT event, so a newer manager note doesn't hide staleness", () => {
    const withManagerNote = seed.activity.filter((a) => a.actor_role === "manager").map((a) => a.deal_id);
    expect(withManagerNote.length).toBeGreaterThan(0);
    for (const id of withManagerNote) {
      const d = seed.deals.find((x) => x.id === id)!;
      const managerAt = seed.activity.find((a) => a.deal_id === id && a.actor_role === "manager")!.created_at;
      expect(managerAt > d.last_activity_at).toBe(true);
      expect(isStale(timing(d), TODAY)).toBe(true);
    }
  });

  // Found in a manual audit: deals 6 and 12 had a next step "set" a day after it was due,
  // which the app itself refuses. The history has to be something a real agent could produce.
  it("a next step is never set after its due date", () => {
    for (const a of seed.activity.filter((a) => a.type === "next_step")) {
      const due = a.text!.match(/due (\d{4}-\d{2}-\d{2})/)![1];
      expect(toDay(new Date(a.created_at)) <= due, `deal ${a.deal_id}`).toBe(true);
    }
  });

  it("days in stage is not just a copy of days quiet", () => {
    const open = seed.deals.filter((d) => d.stage !== "Closed" && d.stage !== "Dead");
    for (const d of open) expect(d.stage_entered_at <= d.last_activity_at).toBe(true);
    const differs = open.filter((d) => toDay(new Date(d.stage_entered_at)) !== toDay(new Date(d.last_activity_at)));
    expect(differs.length).toBeGreaterThanOrEqual(open.length / 2);
  });

  it("closed deals have a close date that is not in the future", () => {
    for (const d of seed.deals.filter((d) => d.stage === "Closed")) {
      expect(d.expected_close_date).not.toBeNull();
      expect(d.expected_close_date! <= TODAY).toBe(true);
    }
  });

  it("no event is in the future", () => {
    const endOfToday = `${TODAY}T23:59:59-06:00`;
    for (const a of seed.activity) expect(new Date(a.created_at) <= new Date(endOfToday)).toBe(true);
  });

  it("dates move with today (re-seeding a week later looks the same)", () => {
    const later = buildSeed(properties as Property[], "2027-01-03");
    const kinds = (deals: DealRow[], today: string) => deals.map((d) => attentionOf(timing(d), today));
    expect(kinds(later.deals, "2027-01-03")).toEqual(kinds(seed.deals, TODAY));
  });
});
