import Link from "next/link";
import { notFound } from "next/navigation";
import { ROLES } from "@/data/roles";
import { buildPageMetadata, getBreadcrumbJsonLd } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import RolePractice from "@/components/RolePractice";
import ShareBar from "@/components/ShareBar";

export function generateStaticParams() {
  return ROLES.map((r) => ({ slug: r.slug }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = ROLES.find((x) => x.slug === slug);
  if (!r) return {};
  return buildPageMetadata({
    title: `${r.name} Interview Questions & Practice Mode`,
    description: `Practise for ${r.name} roles in India: what is tested (${r.tested.join(", ")}), interview rounds, skills and a ${r.questions.length}-question bank with hints.`,
    path: `/roles/${r.slug}/`,
    keywords: [`${r.name} interview questions`, `${r.name} fresher India`, "placement preparation"],
  });
}
export default async function RolePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = ROLES.find((x) => x.slug === slug);
  if (!r) notFound();
  const related = ROLES.filter((x) => x.category === r.category && x.slug !== r.slug).slice(0, 3);
  return (
    <>
      <JsonLd data={getBreadcrumbJsonLd([
        { name: "Home", path: "/" }, { name: "Role Modes", path: "/roles/" }, { name: r.name, path: `/roles/${r.slug}/` },
      ])} />
      <section className="border-b border-border bg-dot-grid py-14">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-subtle">
            <Link href="/" className="hover:text-brand-300">Home</Link> /{" "}
            <Link href="/roles/" className="hover:text-brand-300">Role Modes</Link> /{" "}
            <span className="text-ink">{r.name}</span>
          </nav>
          <span className="mt-4 inline-block rounded-md bg-brand-50 px-2.5 py-1 font-mono text-[11px] font-bold uppercase text-brand-200">{r.category}</span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-5xl">{r.name} Mode</h1>
          <p className="mt-3 text-base text-ink-muted">{r.tagline}</p>
          <div className="mt-5 flex flex-wrap gap-1.5">
            {r.tested.map((t) => (
              <span key={t} className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink-subtle ring-1 ring-border">{t}</span>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-extrabold text-ink">How this role is tested</h2>
        <ol className="mt-4 space-y-2">
          {r.rounds.map((round, i) => (
            <li key={round} className="rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold text-ink shadow-soft">
              Round {i + 1}: {round}
            </li>
          ))}
        </ol>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h3 className="font-extrabold text-ink">Skills to build</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-muted">
              {r.skills.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 shadow-soft">
            <h3 className="font-extrabold text-ink">Who hires for this in India</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">{r.companies.join(" · ")}</p>
            <p className="mt-2 text-sm text-ink-muted">
              Then sharpen company-specific patterns in{" "}
              <Link href="/companies/" className="font-bold text-brand-300 hover:underline">Company Modes</Link>.
            </p>
          </div>
        </div>
        <div className="mt-6 rounded-2xl bg-brand-50 p-5 text-sm leading-relaxed text-brand-200">
          <strong>Pattern note:</strong> {r.tip}
        </div>
        <h2 className="mb-4 mt-12 text-2xl font-extrabold text-ink">{r.name} question bank</h2>
        <RolePractice slug={r.slug} questions={r.questions} />
        <div className="mt-10"><ShareBar title={`${r.name} interview practice`} /></div>
        <div className="mt-10 rounded-2xl border border-border bg-surface p-6 shadow-soft">
          <h2 className="font-extrabold text-ink">7-day sprint</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Days 1–3: finish this bank aloud, weakest topic first. Days 4–5: one mock interview daily.
            Day 6: project/portfolio deep-dive + HR stories. Day 7: revise missed hints and rest.
          </p>
          <Link href="/mock-interview/" className="mt-4 inline-block rounded-xl bg-brand-700 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-800">
            Start a free mock interview
          </Link>
        </div>
        {related.length > 0 && (
          <p className="mt-10 text-sm text-ink-muted">
            Related roles:{" "}
            {related.map((x, i) => (
              <span key={x.slug}>{i > 0 && " · "}
                <Link href={`/roles/${x.slug}/`} className="font-bold text-brand-300 hover:underline">{x.name}</Link>
              </span>
            ))}
          </p>
        )}
      </section>
    </>
  );
}
