import type { Deal } from "@/lib/data";
import { compactMoney } from "@/lib/format";
import { STAGES, attentionOf, isTerminal, sortForMorning } from "@/lib/rules";
import { DealCard } from "./DealCard";

export function AgentBoard({ deals, today, name }: { deals: Deal[]; today: string; name: string }) {
  const todayList = sortForMorning(deals, today).filter((d) => attentionOf(d, today) !== "none");
  const dueToday = deals.filter((d) => !isTerminal(d.stage) && d.nextStepDate === today && attentionOf(d, today) === "none");
  const live = STAGES.filter((s) => !isTerminal(s));

  return (
    <div className="space-y-8">
      <section>
        <h2 className="text-lg font-semibold text-gray-900">Today, {name}</h2>
        <p className="mb-3 text-sm text-gray-600">
          {todayList.length === 0
            ? "Nothing needs attention. Nice."
            : `${todayList.length} deal${todayList.length === 1 ? "" : "s"} need attention, most urgent first.`}
        </p>
        <div className="grid gap-2 md:grid-cols-2">
          {todayList.map((d) => (
            <DealCard key={d.id} deal={d} today={today} showStage />
          ))}
        </div>
        {dueToday.length > 0 && (
          <>
            <h3 className="mt-4 mb-2 text-sm font-semibold text-gray-700">Also due today</h3>
            <div className="grid gap-2 md:grid-cols-2">
              {dueToday.map((d) => (
                <DealCard key={d.id} deal={d} today={today} showStage />
              ))}
            </div>
          </>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-gray-900">All deals by stage</h2>
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
          {live.map((stage) => {
            const inStage = sortForMorning(deals.filter((d) => d.stage === stage), today);
            return (
              <div key={stage} className="rounded-lg bg-gray-50 p-2">
                <h3 className="mb-2 flex justify-between px-1 text-sm font-semibold text-gray-700">
                  <span>{stage} ({inStage.length})</span>
                  <span className="font-normal text-gray-500">{compactMoney(inStage.reduce((s, d) => s + d.listPrice, 0))}</span>
                </h3>
                <div className="space-y-2">
                  {inStage.length === 0 && <p className="px-1 text-sm text-gray-400">None</p>}
                  {inStage.map((d) => (
                    <DealCard key={d.id} deal={d} today={today} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <details className="mt-4 rounded-lg bg-gray-50 p-2">
          <summary className="cursor-pointer px-1 text-sm font-semibold text-gray-700">
            Closed and Dead ({deals.filter((d) => isTerminal(d.stage)).length})
          </summary>
          <div className="mt-2 grid gap-2 md:grid-cols-2">
            {deals.filter((d) => isTerminal(d.stage)).map((d) => (
              <DealCard key={d.id} deal={d} today={today} showStage />
            ))}
          </div>
        </details>
      </section>
    </div>
  );
}
