import { cookies } from "next/headers";
import type { Role } from "./rules";

// No login (see decision log): a cookie remembers who you're viewing as.
export type Viewer =
  | { key: "daniel"; role: "agent"; agentId: number; name: string; label: string }
  | { key: "priya"; role: "manager"; agentId: null; name: string; label: string };

export const VIEWERS: Record<string, Viewer> = {
  daniel: { key: "daniel", role: "agent", agentId: 1, name: "Daniel", label: "Daniel (Agent)" },
  priya: { key: "priya", role: "manager", agentId: null, name: "Priya", label: "Priya (Manager)" },
};

export const VIEWER_COOKIE = "viewer";

export async function getViewer(): Promise<Viewer> {
  const store = await cookies();
  return VIEWERS[store.get(VIEWER_COOKIE)?.value ?? ""] ?? VIEWERS.daniel;
}

export function roleLabel(name: string, role: Role) {
  return role === "manager" ? `${name} (Manager)` : name;
}
