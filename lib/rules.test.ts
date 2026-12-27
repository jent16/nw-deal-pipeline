import { describe, expect, it } from "vitest";
import {
  ALLOWED_MOVES,
  STAGES,
  STALE_AFTER_DAYS,
  type Stage,
  attentionOf,
  canDo,
  canMove,
  daysBetween,
  isClosingThisWeek,
  isCloseMissed,
  isOverdue,
  isStale,
  lastActivityAfter,
  sortForMorning,
  validateMove,
} from "./rules";

const TODAY = "2026-12-27";

function deal(over: Partial<Parameters<typeof attentionOf>[0]> = {}) {
  return {
    id: 1,
    stage: "Lead" as Stage,
    lastActivityDate: TODAY,
    nextStepDate: null as string | null,
    expectedCloseDate: null as string | null,
    ...over,
  };
}

// The table from the plan, written out by hand so the test does not just
// re-read the same constant the code uses.
const EXPECTED: Record<Stage, Stage[]> = {
  Lead: ["Evaluating", "Dead"],
  Evaluating: ["Offer Made", "Dead"],
  "Offer Made": ["Negotiating", "Under Contract", "Dead"],
  Negotiating: ["Offer Made", "Under Contract", "Dead"],
  "Under Contract": ["Closed", "Negotiating", "Dead"],
  Closed: [],
  Dead: ["Lead"],
};

describe("stage transitions", () => {
  it("has 7 stages", () => {
    expect(STAGES).toHaveLength(7);
  });

  for (const from of STAGES) {
    for (const to of STAGES) {
      const allowed = EXPECTED[from].includes(to);
      it(`${from} -> ${to} is ${allowed ? "allowed" : "blocked"}`, () => {
        expect(canMove(from, to)).toBe(allowed);
      });
    }
  }

  it("code table matches the hand-written table", () => {
    expect(ALLOWED_MOVES).toEqual(EXPECTED);
  });

  it("Closed cannot move anywhere", () => {
    for (const to of STAGES) expect(canMove("Closed", to)).toBe(false);
  });

  it("moving to Dead needs a reason", () => {
    expect(validateMove({ from: "Lead", to: "Dead", role: "agent" }).ok).toBe(false);
    expect(validateMove({ from: "Lead", to: "Dead", reason: "   ", role: "agent" }).ok).toBe(false);
    expect(
      validateMove({ from: "Lead", to: "Dead", reason: "Seller sold to someone else", role: "agent" }).ok,
    ).toBe(true);
  });

  it("an illegal move is rejected with a message", () => {
    const r = validateMove({ from: "Lead", to: "Closed", role: "agent" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Lead/);
  });

  // Found by tracing a real flow: without a close date, a deal that goes under
  // contract in the app could never show up as "closing this week".
  it("moving to Under Contract needs an expected close date that isn't in the past", () => {
    const base = { from: "Offer Made" as Stage, to: "Under Contract" as Stage, role: "agent" as const, today: TODAY };
    expect(validateMove(base).ok).toBe(false);
    expect(validateMove({ ...base, closeDate: "2026-12-26" }).ok).toBe(false);
    expect(validateMove({ ...base, closeDate: TODAY }).ok).toBe(true);
    expect(validateMove({ ...base, closeDate: "2027-01-15" }).ok).toBe(true);
  });

  it("other moves don't need a close date", () => {
    expect(validateMove({ from: "Under Contract", to: "Closed", role: "agent", today: TODAY }).ok).toBe(true);
  });

  it("a manager cannot move stages", () => {
    expect(validateMove({ from: "Lead", to: "Evaluating", role: "manager" }).ok).toBe(false);
  });
});

describe("daysBetween (calendar days)", () => {
  it("counts calendar days, not 24h blocks", () => {
    expect(daysBetween("2026-12-25", "2026-12-27")).toBe(2);
    expect(daysBetween("2026-12-27", "2026-12-27")).toBe(0);
    expect(daysBetween("2026-12-28", "2026-12-27")).toBe(-1);
  });
  it("crosses month and year boundaries", () => {
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
    expect(daysBetween("2027-02-27", "2027-03-01")).toBe(2);
  });
  it("is not thrown off by daylight saving", () => {
    expect(daysBetween("2026-03-07", "2026-03-09")).toBe(2);
    expect(daysBetween("2026-10-31", "2026-11-02")).toBe(2);
  });
});

describe("staleness", () => {
  const live = Object.keys(STALE_AFTER_DAYS) as Stage[];

  for (const stage of live) {
    const limit = STALE_AFTER_DAYS[stage]!;
    const ago = (n: number) => {
      const d = new Date(`${TODAY}T00:00:00Z`);
      d.setUTCDate(d.getUTCDate() - n);
      return d.toISOString().slice(0, 10);
    };
    it(`${stage}: ${limit - 1} days quiet is not stale`, () => {
      expect(isStale(deal({ stage, lastActivityDate: ago(limit - 1) }), TODAY)).toBe(false);
    });
    it(`${stage}: exactly ${limit} days quiet is not stale yet`, () => {
      expect(isStale(deal({ stage, lastActivityDate: ago(limit) }), TODAY)).toBe(false);
    });
    it(`${stage}: ${limit + 1} days quiet is stale`, () => {
      expect(isStale(deal({ stage, lastActivityDate: ago(limit + 1) }), TODAY)).toBe(true);
    });
  }

  it("limits match the plan", () => {
    expect(STALE_AFTER_DAYS).toEqual({
      Lead: 2,
      Evaluating: 5,
      "Offer Made": 3,
      Negotiating: 3,
      "Under Contract": 7,
    });
  });

  it("Closed and Dead are never stale", () => {
    expect(isStale(deal({ stage: "Closed", lastActivityDate: "2025-01-01" }), TODAY)).toBe(false);
    expect(isStale(deal({ stage: "Dead", lastActivityDate: "2025-01-01" }), TODAY)).toBe(false);
  });
});

describe("overdue", () => {
  it("due today is not overdue", () => {
    expect(isOverdue(deal({ nextStepDate: TODAY }), TODAY)).toBe(false);
  });
  it("due yesterday is overdue", () => {
    expect(isOverdue(deal({ nextStepDate: "2026-12-26" }), TODAY)).toBe(true);
  });
  it("no next step is not overdue", () => {
    expect(isOverdue(deal({ nextStepDate: null }), TODAY)).toBe(false);
  });
  // Decision (Dec 27): a missed close date is a broken promise, like a missed next step.
  it("a close date that passed without closing is overdue", () => {
    expect(isOverdue(deal({ stage: "Under Contract", expectedCloseDate: "2026-12-26" }), TODAY)).toBe(true);
    expect(isCloseMissed(deal({ stage: "Under Contract", expectedCloseDate: "2026-12-26" }), TODAY)).toBe(true);
  });
  it("closing today is not overdue yet", () => {
    expect(isOverdue(deal({ stage: "Under Contract", expectedCloseDate: TODAY }), TODAY)).toBe(false);
  });
  it("a Closed deal with a past close date is not overdue", () => {
    expect(isOverdue(deal({ stage: "Closed", expectedCloseDate: "2026-12-01" }), TODAY)).toBe(false);
  });
  it("overdue severity uses whichever promise is more overdue", () => {
    const a = deal({ id: 1, stage: "Under Contract", nextStepDate: "2026-12-26", expectedCloseDate: "2026-12-20" });
    const b = deal({ id: 2, nextStepDate: "2026-12-24" });
    expect(sortForMorning([b, a], TODAY).map((d) => d.id)).toEqual([1, 2]);
  });
  it("a future next step does NOT pause staleness (decision: keep it stale)", () => {
    expect(isStale(deal({ stage: "Lead", lastActivityDate: "2026-12-20", nextStepDate: "2027-01-02" }), TODAY)).toBe(true);
  });

  it("Closed and Dead deals are never overdue", () => {
    expect(isOverdue(deal({ stage: "Closed", nextStepDate: "2026-12-01" }), TODAY)).toBe(false);
    expect(isOverdue(deal({ stage: "Dead", nextStepDate: "2026-12-01" }), TODAY)).toBe(false);
  });
});

describe("closing this week", () => {
  it("today through 7 days out counts", () => {
    expect(isClosingThisWeek(deal({ stage: "Under Contract", expectedCloseDate: TODAY }), TODAY)).toBe(true);
    expect(isClosingThisWeek(deal({ stage: "Under Contract", expectedCloseDate: "2027-01-03" }), TODAY)).toBe(true);
  });
  it("8 days out and past dates do not", () => {
    expect(isClosingThisWeek(deal({ stage: "Under Contract", expectedCloseDate: "2027-01-04" }), TODAY)).toBe(false);
    expect(isClosingThisWeek(deal({ stage: "Under Contract", expectedCloseDate: "2026-12-26" }), TODAY)).toBe(false);
  });
  it("Closed deals are not 'closing'", () => {
    expect(isClosingThisWeek(deal({ stage: "Closed", expectedCloseDate: TODAY }), TODAY)).toBe(false);
  });
});

describe("attention and morning order", () => {
  it("overdue wins over stale and closing", () => {
    const d = deal({
      stage: "Under Contract",
      nextStepDate: "2026-12-20",
      lastActivityDate: "2026-12-01",
      expectedCloseDate: "2026-12-29",
    });
    expect(attentionOf(d, TODAY)).toBe("overdue");
  });

  it("stale wins over closing", () => {
    const d = deal({ stage: "Under Contract", lastActivityDate: "2026-12-01", expectedCloseDate: "2026-12-29" });
    expect(attentionOf(d, TODAY)).toBe("stale");
  });

  it("sorts overdue, then stale, then closing, then the rest", () => {
    const fine = deal({ id: 1 });
    const closing = deal({ id: 2, stage: "Under Contract", expectedCloseDate: "2026-12-30" });
    const stale = deal({ id: 3, lastActivityDate: "2026-12-20" });
    const overdue = deal({ id: 4, nextStepDate: "2026-12-26" });
    const ids = sortForMorning([fine, closing, stale, overdue], TODAY).map((d) => d.id);
    expect(ids).toEqual([4, 3, 2, 1]);
  });

  it("within a group, the oldest problem comes first", () => {
    const a = deal({ id: 1, nextStepDate: "2026-12-25" });
    const b = deal({ id: 2, nextStepDate: "2026-12-20" });
    expect(sortForMorning([a, b], TODAY).map((d) => d.id)).toEqual([2, 1]);
  });

  it("does not mutate the input", () => {
    const list = [deal({ id: 1 }), deal({ id: 2, nextStepDate: "2026-12-26" })];
    sortForMorning(list, TODAY);
    expect(list.map((d) => d.id)).toEqual([1, 2]);
  });
});

describe("roles", () => {
  it("agent can move, set next steps, and add notes", () => {
    expect(canDo("agent", "move")).toBe(true);
    expect(canDo("agent", "nextStep")).toBe(true);
    expect(canDo("agent", "note")).toBe(true);
  });
  it("manager can only add notes", () => {
    expect(canDo("manager", "move")).toBe(false);
    expect(canDo("manager", "nextStep")).toBe(false);
    expect(canDo("manager", "note")).toBe(true);
  });
  it("an agent note resets staleness, a manager note does not", () => {
    const before = new Date("2026-12-20T15:00:00Z");
    const now = new Date("2026-12-27T15:00:00Z");
    expect(lastActivityAfter("agent", before, now)).toEqual(now);
    expect(lastActivityAfter("manager", before, now)).toEqual(before);
  });
});
