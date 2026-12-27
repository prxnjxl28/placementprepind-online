"use client";
import { useState } from "react";
import { Share2, Link2, Check, MessageCircle } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export default function ShareBar({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  const url = typeof window !== "undefined" ? window.location.href : "https://www.placementprepind.online/";
  const text = `${title} — free practice on PlacementPrep India`;
  const native = async () => {
    trackEvent("share", { method: "native" }); try { if (navigator.share) await navigator.share({ title, text, url }); } catch {}
  };
  const copy = async () => {
    trackEvent("share", { method: "copy_link" }); try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  };
  const btn = "inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-semibold text-ink hover:border-brand-600 hover:text-brand-300";
  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Share this page">
      <span className="text-sm font-bold text-ink-muted">Share with your batch:</span>
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`} onClick={() => trackEvent("share", { method: "whatsapp" })}>
        <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
      </a>
      <a className={btn} target="_blank" rel="noopener noreferrer"
        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`}>
        <Share2 className="h-4 w-4" aria-hidden="true" /> Post on X
      </a>
      <button className={btn} onClick={copy}>
        {copied ? <Check className="h-4 w-4 text-brand-300" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy link"}
      </button>
      <button className={btn} onClick={native}><Share2 className="h-4 w-4" aria-hidden="true" /> More</button>
    </div>
  );
}
