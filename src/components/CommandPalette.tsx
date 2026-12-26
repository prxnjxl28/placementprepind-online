"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Building2, Briefcase, Layers, FileText, LayoutDashboard, Mic } from "lucide-react";

export interface SearchItem { title: string; sub: string; href: string; kind: string }
const ICONS: Record<string, typeof Search> = { Company: Building2, Role: Briefcase, Track: Layers, Guide: FileText, Page: LayoutDashboard, Mock: Mic };

export default function CommandPalette({ items }: { items: SearchItem[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen((v) => !v); }
      if (e.key === "Escape") setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pp:search", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pp:search", onOpen); };
  }, []);
  useEffect(() => { if (open) { setQ(""); setIdx(0); setTimeout(() => inputRef.current?.focus(), 30); } }, [open]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const pool = needle
      ? items.filter((i) => `${i.title} ${i.sub} ${i.kind}`.toLowerCase().includes(needle))
      : items.filter((i) => i.kind === "Page" || i.kind === "Mock");
    return pool.slice(0, 9);
  }, [items, q]);

  if (!open) return null;
  const go = (href: string) => { setOpen(false); router.push(href); };
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)} role="dialog" aria-modal="true" aria-label="Search PlacementPrep">
      <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-border bg-surface shadow-card" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-border px-5 py-4">
          <Search className="h-5 w-5 shrink-0 text-brand-300" aria-hidden="true" />
          <input ref={inputRef} value={q} onChange={(e) => { setQ(e.target.value); setIdx(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setIdx((v) => Math.min(v + 1, results.length - 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setIdx((v) => Math.max(v - 1, 0)); }
              if (e.key === "Enter" && results[idx]) go(results[idx].href);
            }}
            placeholder="Search companies, roles, tracks…  (TCS, SDE, DSA)"
            className="w-full bg-transparent text-base font-medium text-ink outline-none placeholder:text-ink-subtle" aria-label="Search" />
          <button onClick={() => setOpen(false)} aria-label="Close search" className="rounded-lg p-1 text-ink-muted hover:bg-brand-50"><X className="h-5 w-5" /></button>
        </div>
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((r, i) => {
            const Icon = ICONS[r.kind] ?? Search;
            return (
              <li key={r.href + r.title}>
                <button onClick={() => go(r.href)} onMouseEnter={() => setIdx(i)}
                  className={`flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left ${i === idx ? "bg-brand-50" : ""}`}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-canvas ring-1 ring-border"><Icon className="h-4 w-4 text-brand-300" aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{r.title}</span>
                    <span className="block truncate text-xs text-ink-muted">{r.sub}</span>
                  </span>
                  <span className="rounded-md bg-canvas px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-ink-subtle ring-1 ring-border">{r.kind}</span>
                </button>
              </li>
            );
          })}
          {results.length === 0 && <li className="px-4 py-8 text-center text-sm text-ink-muted">Nothing for “{q}”. Try a company, role or track name.</li>}
        </ul>
        <div className="border-t border-border px-5 py-2.5 font-mono text-[11px] text-ink-subtle">↑↓ navigate · Enter open · Esc close · Ctrl/⌘ K anywhere</div>
      </div>
    </div>
  );
}
