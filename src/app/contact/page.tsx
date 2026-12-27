import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG, buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";

export const metadata = buildPageMetadata({
  title: "Contact PlacementPrep India",
  description:
    "Report a wrong question, suggest a company or role, or ask about PlacementPrep India via the public GitHub repository.",
  path: "/contact/",
  keywords: ["contact PlacementPrep India", "report wrong question"],
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact/" }])} />
      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
          <Link href="/" className="hover:text-brand-300">Home</Link> / <span className="text-ink">Contact</span>
        </nav>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Contact</h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-muted">
          Found a wrong question, a broken page, or a company pattern we should add?
          The fastest route is a GitHub issue on the public repository — it is tracked
          in the open and fixes land there first.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a href={`${SITE_CONFIG.repoUrl}/issues`} target="_blank" rel="noopener noreferrer"
            className="rounded-2xl border border-border bg-surface p-6 shadow-soft transition hover:border-brand-600">
            <h2 className="flex items-center gap-1.5 text-lg font-extrabold text-ink">
              Report or suggest <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Open an issue with the page link and what looks wrong. Question corrections
              with a source link get fixed fastest.
            </p>
          </a>
          <Link href="/about/" className="rounded-2xl border border-border bg-surface p-6 shadow-soft transition hover:border-brand-600">
            <h2 className="text-lg font-extrabold text-ink">About the team</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              PlacementPrep India is a B.Tech CSE capstone project. Meet the team and
              see what is built versus planned.
            </p>
          </Link>
        </div>
      </section>
    </>
  );
}
