import type { Metadata } from "next";
import { Suspense } from "react";
import SolvePageClient from "@/components/SolvePageClient";

export const metadata: Metadata = {
  title: "Exam Workspace",
  description: "Full-page timed exam workspace: write, code with real Python/JavaScript run, or answer MCQ — with integrity checks.",
  robots: { index: false, follow: true },
};

export default function SolvePage() {
  return (
    <Suspense fallback={<p className="mx-auto max-w-3xl px-4 py-20 text-center text-ink-muted">Loading exam workspace…</p>}>
      <SolvePageClient />
    </Suspense>
  );
}
