import {
  APP_TIME_ZONE,
  STALE_AFTER_DAYS,
  attentionOf,
  daysBetween,
  daysQuiet,
  isCloseMissed,
  isNextStepOverdue,
  type Attention,
  type DealTiming,
} from "./rules";

export const money = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

export const compactMoney = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(n);

export function shortDate(day: string) {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function dateTime(iso: string) {
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: APP_TIME_ZONE,
  });
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

export function relativeDay(day: string, today: string) {
  const n = daysBetween(today, day);
  if (n === 0) return "today";
  if (n === 1) return "tomorrow";
  if (n === -1) return "yesterday";
  return n > 0 ? `in ${plural(n, "day")}` : `${plural(-n, "day")} ago`;
}

/** One plain sentence saying why a deal needs attention. */
export function attentionReason(deal: DealTiming & { nextStepText: string | null }, today: string): string | null {
  const a = attentionOf(deal, today);
  switch (a) {
    case "overdue": {
      const parts: string[] = [];
      if (isNextStepOverdue(deal, today)) parts.push(`Next step was due ${relativeDay(deal.nextStepDate!, today)}: ${deal.nextStepText ?? "(no text)"}`);
      if (isCloseMissed(deal, today)) parts.push(`Was expected to close ${relativeDay(deal.expectedCloseDate!, today)} and hasn't`);
      return parts.join(". ");
    }
    case "stale":
      return `No activity for ${plural(daysQuiet(deal, today), "day")} (limit for ${deal.stage} is ${STALE_AFTER_DAYS[deal.stage]})`;
    case "closing":
      return `Expected to close ${relativeDay(deal.expectedCloseDate!, today)}`;
    default:
      return null;
  }
}

export const ATTENTION_STYLE: Record<Exclude<Attention, "none">, { label: string; badge: string; border: string; tile: string }> = {
  overdue: { label: "Overdue", badge: "bg-red-100 text-red-800 ring-red-300", border: "border-l-red-500", tile: "bg-red-50" },
  stale: { label: "Stale", badge: "bg-orange-100 text-orange-800 ring-orange-300", border: "border-l-orange-500", tile: "bg-orange-50" },
  closing: { label: "Closing this week", badge: "bg-blue-100 text-blue-800 ring-blue-300", border: "border-l-blue-500", tile: "bg-blue-50" },
};
