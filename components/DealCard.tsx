import Link from "next/link";
import type { Deal } from "@/lib/data";
import { ATTENTION_STYLE, attentionReason, compactMoney } from "@/lib/format";
import { attentionOf } from "@/lib/rules";

export function AttentionBadge({ deal, today }: { deal: Deal; today: string }) {
  const a = attentionOf(deal, today);
  if (a === "none") return null;
  const s = ATTENTION_STYLE[a];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${s.badge}`}>{s.label}</span>;
}

export function ManagerNoteFlag({ deal }: { deal: Deal }) {
  if (!deal.managerNote) return null;
  return (
    <span className="rounded-full bg-purple-100 px-2 py-0.5 text-xs font-semibold text-purple-800 ring-1 ring-purple-300">
      Note from Priya
    </span>
  );
}

export function DealCard({ deal, today, showAgent = false, showStage = false }: {
  deal: Deal; today: string; showAgent?: boolean; showStage?: boolean;
}) {
  const a = attentionOf(deal, today);
  const reason = attentionReason(deal, today);
  return (
    <Link
      href={`/deals/${deal.id}`}
      className={`block rounded-lg border border-l-4 border-gray-200 p-3 shadow-sm hover:border-gray-400 ${
        a === "none" ? "border-l-gray-200 bg-white" : `${ATTENTION_STYLE[a].border} ${ATTENTION_STYLE[a].tile}`
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-medium text-gray-900">{deal.address}</p>
          <p className="truncate text-sm text-gray-600">
            {deal.city}, {deal.state} · {deal.sellerName}
            {showAgent && <> · <span className="font-medium">{deal.agentName}</span></>}
          </p>
        </div>
        <span className="shrink-0 text-sm font-semibold text-gray-800">{compactMoney(deal.listPrice)}</span>
      </div>
      {(a !== "none" || deal.managerNote || showStage) && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {showStage && <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-700">{deal.stage}</span>}
          <AttentionBadge deal={deal} today={today} />
          <ManagerNoteFlag deal={deal} />
        </div>
      )}
      {reason && <p className="mt-1.5 text-sm text-gray-700">{reason}</p>}
      {a === "none" && deal.nextStepText && deal.nextStepDate && (
        <p className="mt-1.5 text-sm text-gray-500">Next: {deal.nextStepText}</p>
      )}
    </Link>
  );
}
