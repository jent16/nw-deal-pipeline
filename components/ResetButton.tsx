"use client";

import { useFormStatus } from "react-dom";

// Reseeding takes a few seconds and wipes everyone's changes, so confirm and show progress.
export function ResetButton() {
  const { pending } = useFormStatus();
  return (
    <button
      className="underline disabled:no-underline disabled:opacity-60"
      disabled={pending}
      onClick={(e) => {
        if (!confirm("Reset all deals to fresh demo data? Everyone's changes will be lost.")) e.preventDefault();
      }}
    >
      {pending ? "Resetting…" : "Reset demo data"}
    </button>
  );
}
