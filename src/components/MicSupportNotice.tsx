"use client";

import { useEffect, useState } from "react";

/** Upfront browser/mic warning so Firefox users aren't surprised mid-mock. */
export default function MicSupportNotice() {
  const [state, setState] = useState<"ok" | "no-speech-api" | "mic-blocked">("ok");

  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    if (!w.SpeechRecognition && !w.webkitSpeechRecognition) {
      setState("no-speech-api");
      return;
    }
    navigator.permissions
      ?.query({ name: "microphone" as PermissionName })
      .then((p) => {
        if (p.state === "denied") setState("mic-blocked");
      })
      .catch(() => undefined);
  }, []);

  if (state === "ok") return null;
  return (
    <div role="alert" className="mx-auto my-4 max-w-xl rounded-xl border border-amber-800 bg-amber-950 px-4 py-3 text-sm text-amber-200 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
      {state === "no-speech-api" ? (
        <>Voice input isn&apos;t supported in this browser (Firefox included). Use Chrome/Edge for voice,
        or type your answers — scoring works the same.</>
      ) : (
        <>Microphone access is blocked. Allow it in your browser&apos;s site settings for voice answers,
        or type instead — scoring works the same.</>
      )}
    </div>
  );
}
