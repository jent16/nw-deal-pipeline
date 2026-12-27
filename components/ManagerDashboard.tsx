import Link from "next/link";
import type { Deal } from "@/lib/data";
import { ATTENTION_STYLE, compactMoney, relativeDay } from "@/lib/format";
import { STAGES, STALE_AFTER_DAYS, attentionOf, daysBetween, daysQuiet, isCloseMissed, isNextStepOverdue, isTerminal, sortForMorning } from "@/lib/rules";
import { ManagerNoteFlag } from "./DealCard";

export function ManagerDashboard({ deals, today, agents, agentFilter }: {
  deals: Deal[]; today: string; agents: { id: number; name: string }[]; agentFilter: number | null;
}) {
  const shown = agentFilter ? deals.filter((d) => d.agentId === agentFilter) : deals;
  const stuck = sortForMorning(shown, today).filter((d) => {
    const a = attentionOf(d, today);
    return a === "overdue" || a === "stale";
  });
  const openValue = shown.filter((d) => !isTerminal(d.stage)).reduce((s, d) => s + d.listPrice, 0);

  return (
    <div className="space-y-8">
      <nav className="flex flex-wrap gap-2 text-sm" aria-label="Filter by agent">
        {[{ id: null as number | null, name: "All agents" }, ...agents].map((a) => {
          const active = agentFilter === a.id;
          return (
            <Link
              key={a.name}
              href={a.id ? `/?agent=${a.id}` : "/"}
              className={`rounded-full px-3 py-1 ring-1 ${active ? "bg-gray-900 text-white ring-gray-900" : "bg-white text-gray-700 ring-gray-300"}`}
            >
              {a.name}
            </Link>
          );
        })}
      </nav>

      <section>
        <h2 className="text-lg font-semibold text-gray-900">Pipeline</h2>
        <p className="mb-3 text-sm text-gray-600">
          {shown.filter((d) => !isTerminal(d.stage)).length} open deals worth {compactMoney(openValue)} at list price.
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {STAGES.map((stage) => {
            const inStage = shown.filter((d) => d.stage === stage);
            const flagged = inStage.filter((d) => attentionOf(d, today) === "overdue" || attentionOf(d, today) === "stale").length;
            return (
              <div key={stage} className={`rounded-lg border p-3 ${isTerminal(stage) ? "border-gray-200 bg-gray-50" : "border-gray-200 bg-white"}`}>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{stage}</p>
                <p className="text-2xl font-semibold text-gray-900">{inStage.length}</p>
                <p className="text-sm text-gray-600">{compactMoney(inStage.reduce((s, d) => s + d.listPrice, 0))}</p>
                {flagged > 0 && <p className="mt-1 text-xs font-medium text-red-700">{flagged} stuck</p>}
              </div>
            );
          })}
        </div>
      </section>

      {!agentFilter && (
        <section>
          <h2 className="mb-3 text-lg font-semibold text-gray-900">By agent</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] text-left text-sm">
              <thead className="text-gray-500">
                <tr><th className="py-1 pr-3 font-medium">Agent</th><th className="pr-3 font-medium">Open</th><th className="pr-3 font-medium">Overdue</th><th className="pr-3 font-medium">Stale</th><th className="font-medium">Closing this week</th></tr>
              </thead>
              <tbody>
                {agents.map((a) => {
                  const mine = deals.filter((d) => d.agentId === a.id);
                  const count = (k: string) => mine.filter((d) => attentionOf(d, today) === k).length;
                  return (
                    <tr key={a.id} className="border-t border-gray-200">
                      <td className="py-1.5 pr-3"><Link className="underline" href={`/?agent=${a.id}`}>{a.name}</Link></td>
                      <td className="pr-3">{mine.filter((d) => !isTerminal(d.stage)).length}</td>
                      <td className="pr-3">{count("overdue") || "–"}</td>
                      <td className="pr-3">{count("stale") || "–"}</td>
                      <td>{count("closing") || "–"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section>
        <h2 className="text-lg font-semibold text-gray-900">Stuck deals</h2>
        <p className="mb-3 text-sm text-gray-600">Overdue follow-ups and missed closings first, then deals gone quiet past their stage limit.</p>
        {stuck.length === 0 && <p className="text-sm text-gray-500">Nothing stuck.</p>}
        <ul className="space-y-2">
          {stuck.map((d) => {
            const a = attentionOf(d, today) as "overdue" | "stale";
            const limit = STALE_AFTER_DAYS[d.stage]!;
            return (
              <li key={d.id}>
                <Link href={`/deals/${d.id}`} className={`block rounded-lg border border-l-4 border-gray-200 p-3 hover:border-gray-400 ${ATTENTION_STYLE[a].border} ${ATTENTION_STYLE[a].tile}`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-gray-900">{d.address} <span className="font-normal text-gray-600">· {d.agentName}</span></p>
                    <span className="text-sm text-gray-700">{d.stage} · {compactMoney(d.listPrice)}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-700">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${ATTENTION_STYLE[a].badge}`}>{ATTENTION_STYLE[a].label}</span>
                    {isNextStepOverdue(d, today) && <span>Next step due {relativeDay(d.nextStepDate!, today)}</span>}
                    {isCloseMissed(d, today) && <span>Close date passed {relativeDay(d.expectedCloseDate!, today)}</span>}
                    <span>Quiet {daysQuiet(d, today)}d / limit {limit}d</span>
                    <span>In stage {daysBetween(d.stageEnteredDate, today)}d</span>
                    <ManagerNoteFlag deal={d} />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
