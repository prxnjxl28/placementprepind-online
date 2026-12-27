import Link from "next/link";
import { buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildPageMetadata({
  title: "Terms of Use",
  description:
    "Terms for using PlacementPrep India: free placement practice, formative scores only, company names belong to their owners, no hiring guarantee.",
  path: "/terms/",
  keywords: ["PlacementPrep India terms of use"],
});

const SECTIONS: [string, string][] = [
  ["Free practice tool", "PlacementPrep India is a free study and practice website. There is no account, no payment and no paid plan on this site today. If that ever changes, pricing and refund terms will be published here before anyone is charged."],
  ["Scores are formative", "Mock scores, rubric estimates and self-checks are coaching feedback to help you practise. They are not hiring decisions, certifications or predictions of any company's outcome."],
  ["Company names and questions", "Company names, exam names and trademarks belong to their respective owners. PlacementPrep India is not affiliated with or endorsed by any company listed. Practice questions are paraphrased from public candidate reports and official preparation material, with sources linked; they are not leaked or official exam questions."],
  ["Your data", "Practice progress is stored only in your browser (localStorage). Clearing browser data deletes it; use the dashboard backup to keep a copy. See the Privacy page for full data flows."],
  ["Fair use", "Use the site for your own preparation. Do not scrape it at abusive rates, attempt to break the exam workspace integrity checks for a real assessment, or present PlacementPrep scores as official results."],
  ["No guarantee", "The site is provided as-is for practice. Patterns and hiring processes change; always check the company's official careers page for current details."],
];

export default function TermsPage() {
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Terms of Use", path: "/terms/" }])} />
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
          <Link href="/" className="hover:text-brand-300">Home</Link> / <span className="text-ink">Terms</span>
        </nav>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Terms of Use</h1>
        <div className="mt-8 space-y-6">
          {SECTIONS.map(([title, body]) => (
            <section key={title} className="rounded-2xl border border-border bg-surface p-6 shadow-soft">
              <h2 className="text-lg font-extrabold text-ink">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{body}</p>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
