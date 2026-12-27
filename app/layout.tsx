import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { resetDemo, switchViewer } from "./actions";
import { VIEWERS, getViewer } from "@/lib/viewer";
import { ResetButton } from "@/components/ResetButton";
import "./globals.css";

export const metadata: Metadata = {
  title: "Deal Pipeline",
  description: "Keeps an agent's deals from slipping and shows the manager where the pipeline is stuck.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-gray-100 text-gray-900">
        <header className="sticky top-0 z-10 border-b border-gray-200 bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <Link href="/" className="font-semibold">Deal Pipeline</Link>
            <Suspense fallback={<div className="h-9" />}>
              <ViewerSwitch />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
        <footer className="mx-auto max-w-7xl px-4 pb-8 text-sm text-gray-500">
          <form action={resetDemo} className="flex flex-wrap items-center gap-2">
            <span>Demo data is synthetic and dated relative to today.</span>
            <ResetButton />
          </form>
        </footer>
      </body>
    </html>
  );
}

async function ViewerSwitch() {
  const viewer = await getViewer();
  return (
    <form action={switchViewer} className="flex items-center gap-1 rounded-lg bg-gray-100 p-1 text-sm" aria-label="Viewing as">
      <span className="hidden px-2 text-gray-500 sm:inline">Viewing as</span>
      {Object.values(VIEWERS).map((v) => (
        <button
          key={v.key}
          name="viewer"
          value={v.key}
          aria-pressed={viewer.key === v.key}
          className={`rounded-md px-3 py-1.5 ${viewer.key === v.key ? "bg-white font-semibold shadow-sm" : "text-gray-600"}`}
        >
          {v.label}
        </button>
      ))}
    </form>
  );
}
