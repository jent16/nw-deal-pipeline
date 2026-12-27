import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { io } from "next/cache";
import { AttentionBadge, ManagerNoteFlag } from "@/components/DealCard";
import { MoveForm, NextStepForm, NoteForm } from "@/components/DealForms";
import { getActivity, getDeal, type Activity } from "@/lib/data";
import { attentionReason, dateTime, money, relativeDay, shortDate } from "@/lib/format";
import { ALLOWED_MOVES, STALE_AFTER_DAYS, canDo, daysBetween, daysQuiet, isTerminal, toDay } from "@/lib/rules";
import { getViewer, roleLabel } from "@/lib/viewer";

export default function DealPage({ params }: PageProps<"/deals/[id]">) {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading deal…</p>}>
      <DealDetail params={params} />
    </Suspense>
  );
}

async function DealDetail({ params }: { params: PageProps<"/deals/[id]">["params"] }) {
  const { id } = await params;
  const viewer = await getViewer();
  const deal = await getDeal(Number(id));
  // Daniel only sees his own deals; Priya sees everyone's.
  if (!deal || (viewer.role === "agent" && deal.agentId !== viewer.agentId)) notFound();
  const history = await getActivity(deal.id);
  await io();
  const today = toDay(new Date());

  const reason = attentionReason(deal, today);
  const limit = STALE_AFTER_DAYS[deal.stage];

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-gray-600 underline">← Back</Link>

      <header className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl font-semibold text-gray-900">{deal.address}</h1>
          <AttentionBadge deal={deal} today={today} />
          <ManagerNoteFlag deal={deal} />
        </div>
        <p className="text-gray-600">
          {deal.city}, {deal.state} {deal.zip} · {deal.propertyType} · {deal.beds ?? "?"} bd / {deal.baths ?? "?"} ba
          {deal.sqft ? ` · ${deal.sqft.toLocaleString()} sqft` : ""}
        </p>
        <p className="text-gray-800">
          Seller <span className="font-medium">{deal.sellerName}</span> · List {money(deal.listPrice)} · Agent {deal.agentName}
        </p>
        {reason && <p className="font-medium text-gray-900">{reason}</p>}
      </header>

      <dl className="grid grid-cols-2 gap-3 rounded-lg border border-gray-200 bg-white p-4 text-sm sm:grid-cols-4">
        <div><dt className="text-gray-500">Stage</dt><dd className="font-medium">{deal.stage}</dd></div>
        <div><dt className="text-gray-500">In stage</dt><dd className="font-medium">{daysBetween(deal.stageEnteredDate, today)} {daysBetween(deal.stageEnteredDate, today) === 1 ? "day" : "days"}</dd></div>
        <div>
          <dt className="text-gray-500">Last agent activity</dt>
          <dd className="font-medium">{relativeDay(deal.lastActivityDate, today)}{limit !== undefined && ` (limit ${limit}d)`}</dd>
        </div>
        <div>
          <dt className="text-gray-500">{deal.stage === "Closed" ? "Closed on" : "Expected close"}</dt>
          <dd className="font-medium">{deal.expectedCloseDate ? `${shortDate(deal.expectedCloseDate)} (${relativeDay(deal.expectedCloseDate, today)})` : "–"}</dd>
        </div>
        <div className="col-span-2 sm:col-span-4">
          <dt className="text-gray-500">Next step</dt>
          <dd className="font-medium">
            {deal.nextStepText ? `${deal.nextStepText} · due ${shortDate(deal.nextStepDate!)} (${relativeDay(deal.nextStepDate!, today)})` : isTerminal(deal.stage) ? "–" : "None set"}
          </dd>
        </div>
        {deal.deadReason && (
          <div className="col-span-2 sm:col-span-4"><dt className="text-gray-500">Why it died</dt><dd className="font-medium">{deal.deadReason}</dd></div>
        )}
      </dl>

      {viewer.role === "agent" && (
        <div className="grid gap-4 md:grid-cols-2">
          {canDo(viewer.role, "move") && (
            <section className="rounded-lg border border-gray-200 bg-white p-4">
              <h2 className="mb-2 font-semibold">Move stage</h2>
              <MoveForm key={deal.stage} dealId={deal.id} moves={ALLOWED_MOVES[deal.stage]} today={today} closeDate={deal.expectedCloseDate} />
            </section>
          )}
          {canDo(viewer.role, "nextStep") && !isTerminal(deal.stage) && (
            <section className="rounded-lg border border-gray-200 bg-white p-4">
              <h2 className="mb-2 font-semibold">Next step</h2>
              <NextStepForm key={`${deal.nextStepText}-${deal.nextStepDate}`} dealId={deal.id} today={today} current={{ text: deal.nextStepText, date: deal.nextStepDate }} />
            </section>
          )}
        </div>
      )}

      <section className="rounded-lg border border-gray-200 bg-white p-4">
        <h2 className="mb-2 font-semibold">Add a note</h2>
        <NoteForm dealId={deal.id} asManager={viewer.role === "manager"} />
      </section>

      <section>
        <h2 className="mb-2 font-semibold">History</h2>
        <ol className="space-y-2">
          {history.map((h) => (
            <li key={h.id} className={`rounded-lg border p-3 text-sm ${h.actorRole === "manager" ? "border-purple-200 bg-purple-50" : "border-gray-200 bg-white"}`}>
              <div className="flex flex-wrap justify-between gap-2 text-gray-500">
                <span className={h.actorRole === "manager" ? "font-semibold text-purple-800" : "font-medium text-gray-800"}>
                  {roleLabel(h.actorName, h.actorRole)}
                </span>
                <time dateTime={h.at}>{dateTime(h.at)}</time>
              </div>
              <p className="mt-1 text-gray-900">{describe(h)}</p>
            </li>
          ))}
        </ol>
      </section>

      {viewer.role === "manager" && limit !== undefined && (
        <p className="text-xs text-gray-500">Quiet {daysQuiet(deal, today)} {daysQuiet(deal, today) === 1 ? "day" : "days"} by the agent&apos;s activity. Your notes don&apos;t count toward it.</p>
      )}
    </div>
  );
}

function describe(h: Activity) {
  switch (h.type) {
    case "created":
      return h.text ?? "Deal created";
    case "stage_change":
      return `Moved ${h.fromStage} → ${h.toStage}${h.text ? `: ${h.text}` : ""}`;
    case "next_step":
      return `Next step: ${h.text}`;
    default:
      return h.text;
  }
}
