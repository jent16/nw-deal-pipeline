import { Suspense } from "react";
import { io } from "next/cache";
import { AgentBoard } from "@/components/AgentBoard";
import { ManagerDashboard } from "@/components/ManagerDashboard";
import { getAgents, getDeals } from "@/lib/data";
import { toDay } from "@/lib/rules";
import { getViewer } from "@/lib/viewer";

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={<p className="text-gray-500">Loading deals…</p>}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const viewer = await getViewer();
  const deals = await getDeals(viewer.agentId);
  // "Today" must be read per request, never baked into a cached page.
  await io();
  const today = toDay(new Date());

  if (viewer.role === "agent") return <AgentBoard deals={deals} today={today} name={viewer.name} />;

  const agents = await getAgents();
  const raw = (await searchParams).agent;
  const agentFilter = agents.find((a) => String(a.id) === raw)?.id ?? null;
  return <ManagerDashboard deals={deals} today={today} agents={agents} agentFilter={agentFilter} />;
}
