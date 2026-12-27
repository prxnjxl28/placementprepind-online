import Link from "next/link";
import { Briefcase } from "lucide-react";
import { ROLES } from "@/data/roles";
import { absoluteUrl, buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import RoleGrid from "@/components/RoleGrid";

export const metadata = buildPageMetadata({
  title: "Role Modes — Interview Practice by Job Role",
  description:
    "Free role-wise interview practice for SDE, frontend, backend, data analyst, data scientist, QA/SDET, DevOps, APM, business analyst, UI/UX and cybersecurity fresher roles in India.",
  path: "/roles/",
  keywords: ["SDE interview questions", "data analyst interview questions India", "frontend developer interview", "role wise placement preparation"],
});

export default function RolesPage() {
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Role Modes", path: "/roles/" }])} />
      <JsonLd data={{
        "@context": "https://schema.org", "@type": "ItemList",
        name: "Role Interview Modes — India",
        itemListElement: ROLES.map((r, i) => ({ "@type": "ListItem", position: i + 1, name: `${r.name} Mode`, url: absoluteUrl(`/roles/${r.slug}/`) })),
      }} />
      <section className="border-b border-border bg-dot-grid py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">Home</Link> / <span className="text-ink">Role Modes</span>
          </nav>
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 font-mono text-xs font-bold text-brand-200">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" /> {ROLES.length} ROLES · {ROLES.reduce((n, r) => n + r.questions.length, 0)} QUESTIONS
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">Role Modes</h1>
            <p className="mt-4 text-base leading-relaxed text-ink-muted">
              Different roles test different things. Pick your target role to see what it actually tests,
              how its rounds run in India, skills to build, and a practice bank — answer aloud first, hint second.
            </p>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <RoleGrid />
      </section>
    </>
  );
}
