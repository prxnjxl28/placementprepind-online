"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Mic, ArrowUpRight, Search } from "lucide-react";

const NAV_LINKS = [
  { href: "/mock-interview/", label: "Mock" },
  { href: "/tracks/", label: "Tracks" },
  { href: "/companies/", label: "Companies" },
  { href: "/aptitude/", label: "Aptitude" },
  { href: "/dashboard/", label: "Progress" },
];
const MENU_LINKS = [
  { href: "/roles/", label: "Roles" },
  { href: "/daily-quiz/", label: "Daily Quiz" },
  { href: "/rubric/", label: "Rubric" },
  { href: "/guides/", label: "Guides" },
];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[rgba(8,76,56,.16)] bg-[#F7FAF8]/95 text-[#084C38] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-ink transition-opacity hover:opacity-90"
          aria-label="PlacementPrep India Home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C6F36B] text-[#084C38] shadow-sm">
            <Mic className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-base font-extrabold tracking-tight text-ink">
              PlacementPrep <span>India</span>
            </span>
            <span className="font-mono text-[11px] font-medium text-ink-subtle">
              Free voice AI mocks
            </span>
          </span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname?.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "bg-brand-50 text-brand-200"
                    : "text-ink-muted hover:bg-surface hover:text-ink"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="relative">
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-muted hover:bg-surface hover:text-ink">
              Menu
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full z-50 mt-1 w-44 rounded-2xl border border-border bg-surface p-1.5 shadow-card">
                {MENU_LINKS.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}
                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-brand-50">
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          <button type="button" onClick={() => window.dispatchEvent(new Event("pp:search"))}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-ink-muted hover:text-ink" aria-label="Search (Ctrl K)">
            <Search className="h-4 w-4" aria-hidden="true" /> Search
            <kbd className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[10px] ring-1 ring-border">Ctrl K</kbd>
          </button>
          <a
            href="/mock-interview/"
            style={{color:"#084C38"}} className="inline-flex items-center gap-1.5 rounded-full bg-[#C6F36B] px-4 py-2 text-sm font-extrabold text-[#084C38] shadow-sm"
          >
            Open Voice Mock
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-lg border border-border bg-surface p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 pb-5 pt-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {[...NAV_LINKS, ...MENU_LINKS].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-brand-50 hover:text-brand-200"
              >
                {item.label}
              </Link>
            ))}
            <a
              href="/mock-interview/"
              style={{color:"#084C38"}} className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C6F36B] px-4 py-2.5 text-sm font-extrabold text-[#084C38]"
            >
              Open Voice Mock
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
