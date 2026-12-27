import Link from "next/link";
import { Building2 } from "lucide-react";
import { COMPANIES } from "@/data/companies";
import { absoluteUrl, buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import CompanyGrid from "@/components/CompanyGrid";

export const metadata = buildPageMetadata({
  title: "Company Modes — Interview Question Banks for Top India Hirers",
  description:
    "Free company-wise interview practice for TCS, Infosys, Amazon, Microsoft, Flipkart, Goldman Sachs and 25+ big companies hiring in India: rounds, focus areas and question banks with hints.",
  path: "/companies/",
  keywords: ["TCS interview questions", "Amazon SDE interview India", "company wise placement preparation", "Infosys interview questions"],
});

export default function CompaniesPage() {
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Company Modes", path: "/companies/" }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList",
        name: "Company Interview Modes — India",
        itemListElement: COMPANIES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: `${c.name} Mode`, url: absoluteUrl(`/companies/${c.slug}/`) })),
      }} />
      <section className="border-b border-border bg-dot-grid py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">Home</Link> / <span className="text-ink">Company Modes</span>
          </nav>
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-200">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" /> {COMPANIES.length} COMPANIES HIRING IN INDIA
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">Company Modes</h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Pick your target company. See its interview rounds, what it actually tests, and practise a
              question bank built from public sources (official prep + candidate experiences, linked per question) — answer aloud first, hint second, mark it done.
            </p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <CompanyGrid />
      </section>
    </>
  );
}
