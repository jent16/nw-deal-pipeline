// Pipeline rules: pure functions and data tables, no database.
// Every date here is a calendar day "YYYY-MM-DD" in the app's time zone,
// so "2 days" means two calendar days, not 48 hours.

export const APP_TIME_ZONE = "America/Chicago";

export const STAGES = [
  "Lead",
  "Evaluating",
  "Offer Made",
  "Negotiating",
  "Under Contract",
  "Closed",
  "Dead",
] as const;

export type Stage = (typeof STAGES)[number];
export type Role = "agent" | "manager";
export type Attention = "overdue" | "stale" | "closing" | "none";

export const ALLOWED_MOVES: Record<Stage, Stage[]> = {
  Lead: ["Evaluating", "Dead"],
  Evaluating: ["Offer Made", "Dead"],
  "Offer Made": ["Negotiating", "Under Contract", "Dead"],
  Negotiating: ["Offer Made", "Under Contract", "Dead"], // back to Offer Made = counteroffer
  "Under Contract": ["Closed", "Negotiating", "Dead"], // back to Negotiating = inspection issue
  Closed: [], // final
  Dead: ["Lead"], // reopen only
};

// A deal is stale when it has been quiet for MORE than this many days.
// Exactly at the limit is still fine (a Lead touched 2 days ago is not stale yet).
export const STALE_AFTER_DAYS: Partial<Record<Stage, number>> = {
  Lead: 2,
  Evaluating: 5,
  "Offer Made": 3,
  Negotiating: 3,
  "Under Contract": 7,
};

export const CLOSING_WINDOW_DAYS = 7;

export function isTerminal(stage: Stage): boolean {
  return stage === "Closed" || stage === "Dead";
}

export function canMove(from: Stage, to: Stage): boolean {
  return ALLOWED_MOVES[from].includes(to);
}

export type MoveResult = { ok: true } | { ok: false; error: string };

export function validateMove(input: {
  from: Stage;
  to: Stage;
  role: Role;
  reason?: string | null;
  closeDate?: string | null;
  today?: string;
}): MoveResult {
  if (!canDo(input.role, "move")) return { ok: false, error: "Only the deal's agent can change its stage." };
  if (!canMove(input.from, input.to)) {
    return { ok: false, error: `A deal in ${input.from} can't move to ${input.to}.` };
  }
  if (input.to === "Dead" && !input.reason?.trim()) {
    return { ok: false, error: "Say why the deal died." };
  }
  // A contract has a closing date; without it "closing this week" can never fire.
  if (input.to === "Under Contract") {
    if (!input.closeDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.closeDate)) {
      return { ok: false, error: "Set the expected close date." };
    }
    if (input.today && daysBetween(input.today, input.closeDate) < 0) {
      return { ok: false, error: "The expected close date can't be in the past." };
    }
  }
  return { ok: true };
}

// ---- dates ----

function dayNumber(day: string): number {
  const [y, m, d] = day.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

/** Calendar days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: string, to: string): number {
  return Math.round(dayNumber(to) - dayNumber(from));
}

/** The calendar day an instant falls on, in the app's time zone. */
export function toDay(instant: Date, timeZone = APP_TIME_ZONE): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(
    instant,
  );
}

export function addDays(day: string, n: number): string {
  const d = new Date(dayNumber(day) * 86_400_000);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// ---- attention ----

export type DealTiming = {
  id: number | string;
  stage: Stage;
  lastActivityDate: string;
  nextStepDate: string | null;
  expectedCloseDate: string | null;
};

export function daysQuiet(deal: DealTiming, today: string): number {
  return daysBetween(deal.lastActivityDate, today);
}

export function isStale(deal: DealTiming, today: string): boolean {
  const limit = STALE_AFTER_DAYS[deal.stage];
  if (limit === undefined) return false;
  return daysQuiet(deal, today) > limit;
}

export function isNextStepOverdue(deal: DealTiming, today: string): boolean {
  if (isTerminal(deal.stage) || !deal.nextStepDate) return false;
  return daysBetween(deal.nextStepDate, today) > 0;
}

/** The expected close date passed and the deal still isn't Closed (or Dead). */
export function isCloseMissed(deal: DealTiming, today: string): boolean {
  if (isTerminal(deal.stage) || !deal.expectedCloseDate) return false;
  return daysBetween(deal.expectedCloseDate, today) > 0;
}

/** Overdue = a promise was missed: the next step's date or the expected close date. */
export function isOverdue(deal: DealTiming, today: string): boolean {
  return isNextStepOverdue(deal, today) || isCloseMissed(deal, today);
}

/** Days past the most-missed promise (0 if nothing is overdue). */
export function daysOverdue(deal: DealTiming, today: string): number {
  const late = (day: string | null) => (day ? Math.max(0, daysBetween(day, today)) : 0);
  if (isTerminal(deal.stage)) return 0;
  return Math.max(late(deal.nextStepDate), late(deal.expectedCloseDate));
}

export function isClosingThisWeek(deal: DealTiming, today: string): boolean {
  if (isTerminal(deal.stage) || !deal.expectedCloseDate) return false;
  const until = daysBetween(today, deal.expectedCloseDate);
  return until >= 0 && until <= CLOSING_WINDOW_DAYS;
}

export function attentionOf(deal: DealTiming, today: string): Attention {
  if (isOverdue(deal, today)) return "overdue";
  if (isStale(deal, today)) return "stale";
  if (isClosingThisWeek(deal, today)) return "closing";
  return "none";
}

const ATTENTION_RANK: Record<Attention, number> = { overdue: 0, stale: 1, closing: 2, none: 3 };

/** How bad the problem is inside its group; bigger = show first. */
function severity(deal: DealTiming, attention: Attention, today: string): number {
  switch (attention) {
    case "overdue":
      return daysOverdue(deal, today);
    case "stale":
      return daysQuiet(deal, today) - STALE_AFTER_DAYS[deal.stage]!;
    case "closing":
      return -daysBetween(today, deal.expectedCloseDate!);
    default:
      return 0;
  }
}

/** Daniel's morning order: overdue, then stale, then closing this week, then the rest. */
export function sortForMorning<T extends DealTiming>(deals: T[], today: string): T[] {
  return deals
    .map((deal, index) => {
      const attention = attentionOf(deal, today);
      return { deal, index, rank: ATTENTION_RANK[attention], severity: severity(deal, attention, today) };
    })
    .sort((a, b) => a.rank - b.rank || b.severity - a.severity || a.index - b.index)
    .map((x) => x.deal);
}

// ---- roles ----

export type Action = "move" | "nextStep" | "note";

const PERMISSIONS: Record<Role, Action[]> = {
  agent: ["move", "nextStep", "note"],
  manager: ["note"],
};

export function canDo(role: Role, action: Action): boolean {
  return PERMISSIONS[role].includes(action);
}

/**
 * Staleness tracks whether the agent is working the deal, so only agent activity
 * counts. A manager asking "any update?" must not hide the deal she is worried about.
 */
export function lastActivityAfter(role: Role, previous: Date, now: Date): Date {
  return role === "agent" ? now : previous;
}
