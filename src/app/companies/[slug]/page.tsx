import Link from "next/link";
import { notFound } from "next/navigation";
import { COMPANIES } from "@/data/companies";
import { buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import CompanyFlow from "@/components/CompanyFlow";
import ShareBar from "@/components/ShareBar";

export function generateStaticParams() {
  return COMPANIES.map((c) => ({ slug: c.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = COMPANIES.find((x) => x.slug === slug);
  if (!c) return {};
  return buildPageMetadata({
    title: `${c.name} Interview Questions & Practice Mode`,
    description: `Practise for ${c.name} (${c.roles}) in India: interview rounds, focus areas — ${c.focus.join(", ")} — and a ${c.questions.length}-question bank with hints.`,
    path: `/companies/${c.slug}/`,
    keywords: [`${c.name} interview questions`, `${c.name} placement preparation India`],
  });
}
export default async function CompanyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = COMPANIES.find((x) => x.slug === slug);
  if (!c) notFound();
  const related = COMPANIES.filter((x) => x.category === c.category && x.slug !== c.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([
        { name: "Home", path: "/" }, { name: "Company Modes", path: "/companies/" }, { name: c.name, path: `/companies/${c.slug}/` },
      ])} />
      <section className="border-b border-border bg-dot-grid py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">Home</Link> /{" "}
            <Link href="/companies/" className="hover:text-brand-300">Company Modes</Link> /{" "}
            <span className="text-ink">{c.name}</span>
          </nav>
          <span className="mt-4 inline-block rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-brand-200">{c.category}</span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">{c.name} Mode</h1>
          <p className="mt-3 text-base text-ink-muted">{c.roles}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {c.focus.map((f) => (
              <span key={f} className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink-subtle ring-1 ring-border">{f}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <CompanyFlow slug={c.slug} name={c.name} category={c.category} rounds={c.rounds} tip={c.tip} focus={c.focus} questions={c.questions} />
        <p className="mt-6 rounded-xl border border-border bg-canvas px-4 py-3 text-xs leading-relaxed text-ink-muted">
          Bank built 27 Dec 2026 from public sources linked per question — reported patterns for practice, not actual or leaked {c.name} questions. MCQ tests use original PlacementPrep questions matched to this company category.
        </p>
        <div className="mt-10"><ShareBar title={`${c.name} interview practice`} /></div>
        <div className="mt-10 rounded-2xl border border-border bg-surface p-6 shadow-soft">
          <h2 className="font-extrabold text-ink">7-day sprint</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Days 1–2: finish this question bank aloud. Days 3–4: one mock interview daily on your weakest
            focus area. Day 5: project deep-dive + HR stories. Day 6: full timed mock. Day 7: revise hints
            you missed and rest.
          </p>
          <Link href="/mock-interview/" className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
            Start a free mock interview
          </Link>
        </div>
        {related.length > 0 && (
          <p className="mt-10 text-sm text-ink-muted">
            Similar companies:{" "}
            {related.map((r, i) => (
              <span key={r.slug}>{i > 0 && " · "}
                <Link href={`/companies/${r.slug}/`} className="font-bold text-brand-300 hover:underline">{r.name}</Link>
              </span>
            ))}
          </p>
        )}
      </section>
    </>
  );
}
