"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Building2, Mic, LayoutDashboard, Search } from "lucide-react";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/companies/", label: "Companies", icon: Building2 },
  { href: "/mock-interview/", label: "Mock", icon: Mic },
  { href: "/dashboard/", label: "Progress", icon: LayoutDashboard },
];
export default function MobileNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Mobile" className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-5 rounded-3xl border border-border bg-surface/95 p-1.5 shadow-card backdrop-blur-md md:hidden">
      {TABS.slice(0, 2).map((t) => <Tab key={t.href} {...t} active={pathname === t.href || (t.href !== "/" && !!pathname?.startsWith(t.href))} />)}
      <button onClick={() => window.dispatchEvent(new Event("pp:search"))} aria-label="Search"
        className="flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold text-ink-muted">
        <Search className="h-5 w-5" aria-hidden="true" />Search
      </button>
      {TABS.slice(2).map((t) => <Tab key={t.href} {...t} active={!!pathname?.startsWith(t.href)} />)}
    </nav>
  );
}
function Tab({ href, label, icon: Icon, active }: { href: string; label: string; icon: typeof Home; active: boolean }) {
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[11px] font-bold ${active ? "bg-brand-700 text-white" : "text-ink-muted"}`}>
      <Icon className="h-5 w-5" aria-hidden="true" />{label}
    </Link>
  );
}
