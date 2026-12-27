"use client";

import { useActionState, useState } from "react";
import { addNote, moveStage, setNextStep, type ActionState } from "@/app/actions";
import type { Stage } from "@/lib/rules";

const input = "w-full rounded-md border border-gray-300 px-3 py-2 text-base text-gray-900";
const button = "rounded-md bg-gray-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50";

function Status({ state }: { state: ActionState }) {
  if (state.error) return <p role="alert" className="text-sm text-red-700">{state.error}</p>;
  if (state.ok) return <p role="status" className="text-sm text-green-700">{state.ok}</p>;
  return null;
}

export function MoveForm({ dealId, moves, today, closeDate }: { dealId: number; moves: Stage[]; today: string; closeDate: string | null }) {
  const [state, action, pending] = useActionState(moveStage, {});
  const [to, setTo] = useState<Stage | "">("");
  if (moves.length === 0) return <p className="text-sm text-gray-600">Closed is final. No more moves.</p>;
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="dealId" value={dealId} />
      <div className="flex flex-wrap gap-2">
        {moves.map((m) => (
          <label key={m} className={`cursor-pointer rounded-md px-3 py-2 text-sm ring-1 ${to === m ? "bg-gray-900 text-white ring-gray-900" : "bg-white text-gray-800 ring-gray-300"}`}>
            <input type="radio" name="to" value={m} className="sr-only" checked={to === m} onChange={() => setTo(m)} />
            {m === "Dead" ? "Mark dead" : `Move to ${m}`}
          </label>
        ))}
      </div>
      {to === "Dead" && (
        <textarea name="reason" required placeholder="Why did it die? (required)" className={input} rows={2} />
      )}
      {to === "Under Contract" && (
        <label className="block text-sm text-gray-700">
          Expected close date (required)
          <input name="closeDate" type="date" required min={today} defaultValue={closeDate && closeDate >= today ? closeDate : ""} className={`${input} mt-1 w-auto`} />
        </label>
      )}
      {to && (
        <button className={button} disabled={pending}>{pending ? "Saving…" : "Confirm"}</button>
      )}
      <Status state={state} />
    </form>
  );
}

export function NextStepForm({ dealId, today, current }: { dealId: number; today: string; current: { text: string | null; date: string | null } }) {
  const [state, action, pending] = useActionState(setNextStep, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="dealId" value={dealId} />
      <input name="text" required defaultValue={current.text ?? ""} placeholder="What's next? e.g. Call seller about counter" className={input} />
      <div className="flex flex-wrap gap-2">
        <input name="date" type="date" required min={today} defaultValue={current.date && current.date >= today ? current.date : ""} className={`${input} w-auto`} />
        <button className={button} disabled={pending}>{pending ? "Saving…" : "Save next step"}</button>
      </div>
      <Status state={state} />
    </form>
  );
}

export function NoteForm({ dealId, asManager }: { dealId: number; asManager: boolean }) {
  // React resets the form's fields after the action finishes.
  const [state, action, pending] = useActionState(addNote, {});
  return (
    <form action={action} className="space-y-2">
      <input type="hidden" name="dealId" value={dealId} />
      <textarea name="text" required rows={2} placeholder={asManager ? "Note to Daniel (shows as from Priya)" : "What happened?"} className={input} />
      <button className={button} disabled={pending}>{pending ? "Saving…" : "Add note"}</button>
      {asManager && <p className="text-xs text-gray-500">Manager notes are labeled and don&apos;t reset the stale timer.</p>}
      <Status state={state} />
    </form>
  );
}
