import Link from "next/link";
import { ShieldCheck, Lock } from "lucide-react";
import { DATA_FLOW_TABLE } from "@/data/platform";
import { buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildPageMetadata({
  title: "Privacy Policy, Data Flows & DPDP Act 2023 Safeguards",
  description:
    "Transparent data-flow disclosures for PlacementPrep India, designed in line with India's Digital Personal Data Protection (DPDP) Act 2023 and GDPR principles. Zero audio or video stored.",
  path: "/privacy/",
  keywords: [
    "DPDP Act 2023 AI interview privacy",
    "PlacementPrep data flow disclosure",
    "student mock interview privacy policy",
  ],
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={getBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Privacy & DPDP Act 2023", path: "/privacy/" },
        ])}
      />

      <section className="border-b border-border bg-dot-grid py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">
              Home
            </Link>{" "}
            / <span className="text-ink">Privacy &amp; Data Flows</span>
          </nav>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-200">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            DPDP Act 2023 &amp; privacy by design
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
            Privacy Policy &amp; Transparent Data-Flow Disclosure
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted">
            PlacementPrep India is designed around the principles of India&apos;s{" "}
            <strong>Digital Personal Data Protection Act, 2023</strong> (consent, purpose
            limitation, data minimization, and right to erasure) and GDPR-style practice. As an
            academic capstone platform, full independent legal audit has not yet been conducted and
            is not claimed.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-semibold text-ink">
          Exactly Where Your Data Goes
        </h2>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-border bg-surface shadow-soft">
          <table className="w-full min-w-[680px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-canvas text-xs font-bold text-ink-subtle">
                <th className="px-4 py-3.5">Data Type</th>
                <th className="px-4 py-3.5">Where It Goes</th>
                <th className="px-4 py-3.5">Stored by PlacementPrep?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {DATA_FLOW_TABLE.map((row) => (
                <tr key={row.data}>
                  <td className="px-4 py-3.5 font-bold text-ink">{row.data}</td>
                  <td className="px-4 py-3.5 text-ink-muted">{row.whereItGoes}</td>
                  <td className="px-4 py-3.5 font-semibold text-brand-200">
                    {row.storedByUs}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <div className="flex items-center gap-2 text-brand-300">
              <Lock className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-ink">Security Controls</h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>• No account or signup: there are no passwords, sessions, or registration codes to protect.</li>
              <li>• Progress is stored only in your browser; nothing is synced to a server account.</li>
              <li>• AI scoring and transcription endpoints are rate-limited and same-origin checked when the AI service is configured.</li>
              <li>• Security headers are set on every response, including HSTS, nosniff, and a microphone permission policy limited to this site.</li>
            </ul>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
            <div className="flex items-center gap-2 text-brand-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-semibold text-ink">Ethical AI Safeguards</h2>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li>• No account is created; recording starts only when you tap the microphone button.</li>
              <li>• Clear statement that all rubric scores are formative coaching feedback — never automated hiring decisions.</li>
              <li>• Scoring prompts grade strictly on answer content and communication rubric — never name, gender, or accent.</li>
              <li>• When AI transcription is available and you record a voice answer, your audio (up to 2 minutes) is sent through our server to our AI provider for transcription; we do not store the audio, and the provider processes it under its own policy. If server transcription is unavailable, your browser&apos;s built-in speech recognition may be used instead, which may send audio to the browser vendor&apos;s speech service, and the transcript source is labelled in the simulator. When you tap Evaluate and AI scoring is available, your question and answer transcript are sent through our server to our AI provider to produce accuracy, depth and clarity scores, feedback, and a follow-up question. If AI scoring is unavailable, clearly labelled keyword-based practice feedback runs in your browser instead, no transcript is sent for scoring, and that feedback is not AI evaluation and is never presented as AI-generated. Do not include personal or confidential information in an answer.</li>
              <li>• Focus-event telemetry (tab switch, window blur, paste) is summarized strictly as informational self-awareness, not punitive proctoring.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
