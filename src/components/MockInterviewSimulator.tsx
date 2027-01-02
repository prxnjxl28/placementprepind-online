
"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Mic,
  Volume2,
  VolumeX,
  Keyboard,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowUpRight,
  RotateCcw,
  Square,
  Eye,
  FileText,
  Shuffle,
} from "lucide-react";
import { INTERVIEW_TRACKS, type TrackQuestion } from "@/data/tracks";
import { trackEvent } from "@/lib/analytics";
import DifficultySelect, { toDifficulty, type Difficulty } from "@/components/DifficultySelect";
import { recordAttempt } from "@/lib/progress";
import { buildDemoPool, pickNextDemoEntry, shouldAutoRotate, DEMO_ROTATE_MS } from "@/lib/demo-rotation";

interface EvaluationResult {
  accuracy: number;
  depth: number;
  structure: number;
  overall: number;
  matchedConcepts: string[];
  missedConcepts: string[];
  strengths: string[];
  improvements: string[];
  wordCount: number;
  feedback?: string;
  followUp?: string;
  scoringMode: "ai" | "keyword-fallback";
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives?: number;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort?: () => void;
}

function evaluateAnswer(
  answer: string,
  question: TrackQuestion,
  isHrTrack: boolean
): EvaluationResult {
  const clean = answer.trim();
  const lower = clean.toLowerCase();
  const words = clean.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const matchedConcepts = question.keyConcepts.filter((concept) => {
    const tokens = concept
      .toLowerCase()
      .replace(/[^a-z0-9\s+]/g, " ")
      .split(/\s+/)
      .filter((t) => t.length > 2);

    if (tokens.length === 0) return lower.includes(concept.toLowerCase());

    return tokens.some((tok) => lower.includes(tok));
  });

  const missedConcepts = question.keyConcepts.filter(
    (c) => !matchedConcepts.includes(c)
  );

  const conceptRatio =
    question.keyConcepts.length > 0
      ? matchedConcepts.length / question.keyConcepts.length
      : 0;

  const reasoningMarkers = [
    "because",
    "trade-off",
    "tradeoff",
    "however",
    "whereas",
    "instead",
    "complexity",
    "o(",
    "edge case",
    "scale",
    "latency",
    "memory",
    "mitigat",
    "result",
    "metric",
    "impact",
    "situation",
    "action",
  ];

  const reasoningHits = reasoningMarkers.filter((m) =>
    lower.includes(m)
  ).length;

  const structureMarkers = [
    "first",
    "second",
    "finally",
    "for example",
    "example",
    "step",
    "summary",
    "situation",
    "task",
    "action",
    "result",
    "in practice",
  ];

  const structureHits = structureMarkers.filter((m) =>
    lower.includes(m)
  ).length;

  const lengthFactor =
    wordCount >= 45 ? 1 : wordCount >= 25 ? 0.78 : wordCount >= 12 ? 0.52 : 0.25;

  const accuracy = Math.min(
    10,
    Math.max(
      1,
      Math.round((conceptRatio * 7.5 + lengthFactor * 2.5) * 10) / 10
    )
  );

  const depth = Math.min(
    10,
    Math.max(
      1,
      Math.round(
        (Math.min(1, reasoningHits / 4) * 5.5 +
          conceptRatio * 2.5 +
          lengthFactor * 2) *
          10
      ) / 10
    )
  );

  const structure = Math.min(
    10,
    Math.max(
      1,
      Math.round(
        (Math.min(1, structureHits / 3) * 4.5 +
          (wordCount >= 35 && wordCount <= 220 ? 3.5 : 2) +
          (clean.includes(".") || clean.includes(",") ? 2 : 0.8)) *
          10
      ) / 10
    )
  );

  const overall = Math.round(((accuracy + depth + structure) / 3) * 10) / 10;

  const strengths: string[] = [];
  const improvements: string[] = [];

  if (matchedConcepts.length >= 2) {
    strengths.push(
      `Covered ${matchedConcepts.length} of ${question.keyConcepts.length} core concepts (${matchedConcepts.slice(0, 3).join(", ")}).`
    );
  }

  if (reasoningHits >= 2) {
    strengths.push("Good use of causal reasoning and trade-off language.");
  }

  if (wordCount >= 40) {
    strengths.push(
      `Substantive spoken/typed length (${wordCount} words) with clear detail.`
    );
  }

  if (strengths.length === 0) {
    strengths.push(
      "Direct, concise opening attempt — expand with one concrete example to boost depth."
    );
  }

  if (missedConcepts.length > 0) {
    improvements.push(
      `Explicitly weave in missing key concepts: ${missedConcepts.slice(0, 3).join(", ")}.`
    );
  }

  if (isHrTrack && !lower.includes("result") && !lower.includes("impact")) {
    improvements.push(
      "Close your STAR answer with a measurable Result (metrics, test count, or user outcome)."
    );
  } else if (reasoningHits < 2) {
    improvements.push(
      "Explain WHY your approach works and mention one trade-off or edge case."
    );
  }

  if (wordCount < 35) {
    improvements.push(
      "Aim for a 60–90 second spoken explanation (~60–130 words) using headline -> mechanism -> example."
    );
  }

  return {
    accuracy,
    depth,
    structure,
    overall,
    matchedConcepts,
    missedConcepts,
    strengths,
    improvements,
    wordCount,
    scoringMode: "keyword-fallback",
  };
}

export function MockInterviewSimulator({
  initialTrackSlug = "dsa",
  compact = false,
  rotateDemo = false,
}: {
  initialTrackSlug?: string;
  compact?: boolean;
  /** Homepage demo: rotate through real questions across tracks until touched. */
  rotateDemo?: boolean;
}) {
  const [selectedSlug, setSelectedSlug] = useState(initialTrackSlug);
  const [difficulty, setDifficulty] = useState<Difficulty>("All");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [mode, setMode] = useState<"voice" | "text">("voice");
  const [resumeSkill, setResumeSkill] = useState("React, Node.js, MongoDB");
  const [answer, setAnswer] = useState("");
  const [interimText, setInterimText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [recordSecondsLeft, setRecordSecondsLeft] = useState(120);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [, setSpeechSupported] = useState(true);
  const [micUnavailable, setMicUnavailable] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [focusEvents, setFocusEvents] = useState({
    tabBlur: 0,
    paste: 0,
  });

  const [flipped, setFlipped] = useState(false);
  const [demoHovered, setDemoHovered] = useState(false);
  const [demoInteracted, setDemoInteracted] = useState(false);
  const [demoOutgoing, setDemoOutgoing] = useState<{ id: string; text: string; meta: string } | null>(null);
  const [demoHeight, setDemoHeight] = useState<number | undefined>(undefined);
  const [shuffleSpin, setShuffleSpin] = useState(0);
  const demoInnerRef = useRef<HTMLDivElement | null>(null);
  const demoPrevRef = useRef<{ id: string; text: string; meta: string } | null>(null);
  const [levels, setLevels] = useState<number[]>(() => Array(24).fill(0));
  const [shown, setShown] = useState({ accuracy: 0, depth: 0, clarity: 0 });
  const waveRafRef = useRef(0);
  const voicePulseRef = useRef(0);
  const interimRef = useRef("");
  const restartTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const shouldRestartRef = useRef(false);
  const hasTrackedInterviewStartRef = useRef(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordStreamRef = useRef<MediaStream | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordDiscardRef = useRef(false);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const scoringRef = useRef(false);
  // Incremented on Reset so in-flight recording/transcription/scoring
  // results from before the reset are discarded, not restored.
  const resetGenerationRef = useRef(0);

  const track = useMemo(
    () =>
      INTERVIEW_TRACKS.find((t) => t.slug === selectedSlug) ||
      INTERVIEW_TRACKS[0],
    [selectedSlug]
  );

  const pool = useMemo(() => {
    const filtered = track.questions.filter(
      (q) => difficulty === "All" || toDifficulty(q.difficulty) === difficulty
    );
    return filtered.length ? filtered : track.questions;
  }, [track, difficulty]);

  const difficultyCounts: Record<Difficulty, number> = {
    All: track.questions.length,
    Easy: track.questions.filter((q) => toDifficulty(q.difficulty) === "Easy").length,
    Medium: track.questions.filter((q) => toDifficulty(q.difficulty) === "Medium").length,
    Hard: track.questions.filter((q) => toDifficulty(q.difficulty) === "Hard").length,
  };

  const question = pool[questionIndex % pool.length];

  // Dynamic homepage demo: rotate real questions across all tracks/topics
  // until the visitor interacts. Never rotates mid-answer or on hover/focus.
  const demoPool = useMemo(() => buildDemoPool(INTERVIEW_TRACKS), []);
  const applyDemoEntry = (entry: ReturnType<typeof pickNextDemoEntry>) => {
    if (!entry) return;
    setDifficulty("All");
    setSelectedSlug(entry.trackSlug);
    setQuestionIndex(entry.questionIndexInTrack);
    setFlipped(false);
  };
  const shuffleDemoQuestion = () => {
    setShuffleSpin((n) => n + 1);
    stopListening();
    setAnswer("");
    setEvaluation(null);
    setShowFollowUp(false);
    applyDemoEntry(pickNextDemoEntry(demoPool, question.id));
  };
  // First paint: jump to a random question so repeat visits differ.
  useEffect(() => {
    if (!rotateDemo) return;
    try { if (sessionStorage.getItem("pp-sim-answer")) { setDemoInteracted(true); return; } } catch { /* private mode */ }
    applyDemoEntry(pickNextDemoEntry(demoPool, question.id));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!rotateDemo) return;
    const timer = setInterval(() => {
      const canRotate = shouldAutoRotate({
        enabled: rotateDemo,
        hoveredOrFocused: demoHovered,
        interacted: demoInteracted,
        hasAnswer: answer.trim().length > 0 || interimText.trim().length > 0,
        busy: isListening || isProcessing || isTranscribing || isSpeaking || flipped,
        hasEvaluation: evaluation !== null,
        documentVisible: document.visibilityState === "visible",
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
      if (canRotate) applyDemoEntry(pickNextDemoEntry(demoPool, question.id));
    }, DEMO_ROTATE_MS);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rotateDemo, demoHovered, demoInteracted, answer, interimText, isListening, isProcessing, isTranscribing, isSpeaking, flipped, evaluation, question.id, demoPool]);

  // Smooth crossfade: keep the outgoing question mounted briefly while the
  // incoming one fades/slides in, and animate the container height to the
  // new content so nothing below jumps. Reduced motion: instant swap.
  const demoMeta = rotateDemo && track.targetCompanies.length > 0
    ? `Relevant for ${track.targetCompanies.slice(0, 3).join(" · ")}${!demoInteracted ? " · new question every few seconds — tap Shuffle or start answering" : ""}`
    : "";
  useLayoutEffect(() => {
    if (!rotateDemo) return;
    const prev = demoPrevRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prev && prev.id !== question.id && !reduced) {
      setDemoOutgoing(prev);
      const t = setTimeout(() => setDemoOutgoing(null), 600);
      demoPrevRef.current = { id: question.id, text: question.question, meta: demoMeta };
      return () => clearTimeout(t);
    }
    demoPrevRef.current = { id: question.id, text: question.question, meta: demoMeta };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question.id, rotateDemo]);
  useLayoutEffect(() => {
    if (!rotateDemo || !demoInnerRef.current) return;
    const el = demoInnerRef.current;
    const measure = () => setDemoHeight(el.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [question.id, demoMeta, rotateDemo]);

  // Answer persistence: survive an accidental reload within the tab session.
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem("pp-sim-answer");
      if (saved) setAnswer(saved.slice(0, 6000));
    } catch { /* private mode */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      if (answer) sessionStorage.setItem("pp-sim-answer", answer.slice(0, 6000));
      else sessionStorage.removeItem("pp-sim-answer");
    } catch { /* private mode */ }
  }, [answer]);

  useEffect(() => {
    if (!evaluation) { setShown({ accuracy: 0, depth: 0, clarity: 0 }); return; }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown({ accuracy: evaluation.accuracy, depth: evaluation.depth, clarity: evaluation.structure }); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 900);
      setShown({ accuracy: evaluation.accuracy * k, depth: evaluation.depth * k, clarity: evaluation.structure * k });
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [evaluation]);

  // Waveform is animated WITHOUT opening a second microphone stream.
  // Previously getUserMedia ran alongside SpeechRecognition; on phones
  // (and some Android Chrome builds) the two mic consumers clash and
  // recognition silently hears nothing. Recognition now owns the mic alone.
  const stopWaveform = () => {
    cancelAnimationFrame(waveRafRef.current);
    if (audioCtxRef.current) { void audioCtxRef.current.close().catch(() => {}); audioCtxRef.current = null; }
    setLevels(Array(24).fill(0));
  };
  const startAnalyserWaveform = (stream: MediaStream) => {
    // Waveform reads the recorder's own stream — no second mic consumer.
    try {
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(data);
        setLevels(Array.from({ length: 24 }, (_, i) =>
          Math.max(0.04, (data[Math.floor((i / 24) * data.length * 0.7)] || 0) / 255)));
        waveRafRef.current = requestAnimationFrame(loop);
      };
      waveRafRef.current = requestAnimationFrame(loop);
    } catch { startWaveform(); }
  };
  const startWaveform = () => {
    cancelAnimationFrame(waveRafRef.current);
    const loop = (t: number) => {
      // Amplitude comes from recognition events (speechstart/result),
      // never a getUserMedia stream. Pulse decays between events.
      voicePulseRef.current *= 0.94;
      const amp = Math.max(0.05, voicePulseRef.current);
      const k = t / 1000;
      setLevels(Array.from({ length: 24 }, (_, i) =>
        Math.max(0.04, amp * (0.55 + 0.45 * Math.sin(k * 9 + i * 0.8)))));
      waveRafRef.current = requestAnimationFrame(loop);
    };
    waveRafRef.current = requestAnimationFrame(loop);
  };

  // Single release path for the mic: abort recognition (stop() can hold
  // the mic while it finalises), drop handlers so onend cannot restart
  // it, and stop the waveform stream's tracks.
  const stopListening = () => {
    // Discard (do not transcribe) any in-progress recording: used on
    // question change, reset, typed mode, tab hide and Evaluate.
    recordDiscardRef.current = true;
    if (recordTimerRef.current) { clearInterval(recordTimerRef.current); recordTimerRef.current = null; }
    const recorder = recorderRef.current;
    recorderRef.current = null;
    if (recorder && recorder.state !== "inactive") { try { recorder.stop(); } catch { /* already stopped */ } }
    recordStreamRef.current?.getTracks().forEach((t) => t.stop());
    recordStreamRef.current = null;
    shouldRestartRef.current = false;
    if (restartTimerRef.current) { clearTimeout(restartTimerRef.current); restartTimerRef.current = null; }
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      recognition.onstart = null;
      recognition.onaudiostart = null;
      recognition.onspeechstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        if (recognition.abort) recognition.abort();
        else recognition.stop();
      } catch { /* already ended */ }
    }
    stopWaveform();
    setIsListening(false);
    if (interimRef.current.trim()) {
      const pending = interimRef.current.trim();
      setAnswer((prev) => `${prev}${prev ? " " : ""}${pending}`);
    }
    interimRef.current = "";
    setInterimText("");
  };

  const trackInterviewStart = (inputMode: "voice" | "text") => {
    if (hasTrackedInterviewStartRef.current) return;

    trackEvent("start_mock_interview", {
      track_name: track.name,
      track_slug: track.slug,
      input_mode: inputMode,
      difficulty,
      simulator_type: compact ? "homepage_demo" : "full_simulator",
    });

    hasTrackedInterviewStartRef.current = true;
  };

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };

    const canRecord = typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia;
    if (!canRecord && !win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setSpeechSupported(false);
      setMicUnavailable(true);
      setStatusMessage("Voice answers are not supported in this browser. Type your answer below instead.");
    }
  }, []);

  useEffect(() => {
    const releaseOnLeave = () => {
      stopListening();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
    const handleVisibility = () => {
      if (document.hidden) {
        setFocusEvents((prev) => ({
          ...prev,
          tabBlur: prev.tabBlur + 1,
        }));
        // Tab hidden / app switched: do not keep recording in background.
        releaseOnLeave();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("pagehide", releaseOnLeave);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("pagehide", releaseOnLeave);
      releaseOnLeave();
    };
    // stopListening only touches refs and stable setState functions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startBrowserRecognition = () => {
    if (recognitionRef.current) return; // already recording; never stack sessions
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };

    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechCtor) {
      setSpeechSupported(false);
      setMicUnavailable(true);
      setStatusMessage("Voice answers are not supported in this browser. Type your answer below instead.");
      document.getElementById("sim-answer")?.focus();
      return;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);

    setStatusMessage(null);

    const recognition = new SpeechCtor();
    const isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
    recognition.continuous = !isMobile; // mobile engines end sessions; we restart below
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.lang = "en-IN";
    recognition.onstart = () => { setIsListening(true); setStatusMessage("Listening — speak now."); };
    recognition.onaudiostart = () => setStatusMessage("Listening — speak now.");
    recognition.onspeechstart = () => { voicePulseRef.current = 1; setStatusMessage(null); };

    recognition.onresult = (event) => {
      let finalChunk = "";
      let liveChunk = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript || "";

        if (event.results[i].isFinal) {
          finalChunk += `${chunk} `;
        } else {
          liveChunk += chunk;
        }
      }

      if (finalChunk.trim()) {
        setAnswer((prev) => `${prev}${prev ? " " : ""}${finalChunk.trim()}`);
      }

      voicePulseRef.current = Math.min(1, 0.45 + (finalChunk.length + liveChunk.length) / 60);
      interimRef.current = liveChunk;
      setInterimText(liveChunk);
    };

    recognition.onerror = (err) => {
      if (err.error === "not-allowed" || err.error === "service-not-allowed") {
        stopListening();
        setMicUnavailable(true);
        setStatusMessage(
          "Microphone permission denied — you can continue right away in Typed-Answer Mode."
        );
        setMode("text");
      } else if (err.error === "no-speech") {
        setStatusMessage("No speech heard yet — keep speaking, or tap Stop and try again closer to the mic.");
        // onend restart (below) keeps the session alive.
      } else if (err.error !== "aborted") {
        stopListening();
        setStatusMessage(
          err.error === "audio-capture"
            ? "No microphone found or it is busy in another app — close other recording apps and tap to answer again."
            : err.error === "network"
              ? "Speech recognition needs an internet connection — check your connection and tap to answer again."
              : "Voice recording stopped — tap to answer again or use Typed Mode."
        );
      }
    };

    recognition.onend = () => {
      if (shouldRestartRef.current && recognitionRef.current === recognition) {
        // Mobile engines stop after each phrase/silence. Restart after a
        // short delay — immediate restart throws InvalidStateError and
        // the mic appears dead.
        restartTimerRef.current = setTimeout(() => {
          if (!shouldRestartRef.current || recognitionRef.current !== recognition) return;
          try { recognition.start(); }
          catch { if (recognitionRef.current === recognition) stopListening(); }
        }, 300);
        return;
      }
      if (recognitionRef.current === recognition) stopListening();
    };

    recognitionRef.current = recognition;
    shouldRestartRef.current = true;

    try {
      recognition.start();
      setIsListening(true);
      startWaveform();
      trackInterviewStart("voice");
    } catch {
      stopListening();
      setMicUnavailable(true);
      setMode("text");
      setStatusMessage(
        "Could not start microphone recording. Please try again or use Typed Mode."
      );
    }
  };

  // Primary path: record with MediaRecorder (works on iPhone Safari,
  // which has no Web Speech API) and transcribe server-side. Browser
  // speech recognition (en-IN) is only the fallback if recording or
  // transcription fails.
  const startRecording = async () => {
    if (recorderRef.current || recognitionRef.current) return;
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      startBrowserRecognition();
      return;
    }
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setStatusMessage(null);
    const generation = resetGenerationRef.current;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      startBrowserRecognition();
      return;
    }
    if (generation !== resetGenerationRef.current) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const mimeType = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus"]
      .find((t) => { try { return MediaRecorder.isTypeSupported(t); } catch { return false; } });
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    } catch {
      stream.getTracks().forEach((t) => t.stop());
      startBrowserRecognition();
      return;
    }
    recordChunksRef.current = [];
    recordDiscardRef.current = false;
    recorderRef.current = recorder;
    recordStreamRef.current = stream;
    recorder.ondataavailable = (e) => { if (e.data.size) recordChunksRef.current.push(e.data); };
    recorder.onstop = () => {
      const chunks = recordChunksRef.current;
      recordChunksRef.current = [];
      stream.getTracks().forEach((t) => t.stop());
      if (recordStreamRef.current === stream) recordStreamRef.current = null;
      if (recorderRef.current === recorder) recorderRef.current = null;
      if (recordTimerRef.current) { clearInterval(recordTimerRef.current); recordTimerRef.current = null; }
      stopWaveform();
      setIsListening(false);
      if (recordDiscardRef.current) { recordDiscardRef.current = false; return; }
      const type = recorder.mimeType || mimeType || "audio/webm";
      const ext = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : "webm";
      void transcribeRecording(new Blob(chunks, { type }), ext);
    };
    recorder.start(1000);
    setIsListening(true);
    setRecordSecondsLeft(120);
    startAnalyserWaveform(stream);
    trackInterviewStart("voice");
    setStatusMessage("Recording — answer out loud, then tap Stop. Max 2 minutes.");
    const startedAt = Date.now();
    recordTimerRef.current = setInterval(() => {
      const left = 120 - Math.floor((Date.now() - startedAt) / 1000);
      setRecordSecondsLeft(Math.max(0, left));
      if (left <= 0) stopRecording();
    }, 500);
  };

  const stopRecording = () => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recordDiscardRef.current = false;
      try { recorder.stop(); } catch { /* onstop still fires */ }
    } else {
      stopListening();
    }
  };

  const transcribeRecording = async (blob: Blob, ext: string) => {
    const generation = resetGenerationRef.current;
    if (blob.size < 1000) {
      setStatusMessage("That recording was too short — tap to answer and speak for a few seconds.");
      return;
    }
    setIsTranscribing(true);
    setStatusMessage("Transcribing your answer…");
    try {
      const form = new FormData();
      form.append("audio", blob, `answer.${ext}`);
      form.append("hint", `${question.question} ${question.keyConcepts.join(", ")}`);
      const response = await fetch("/api/transcribe/", { method: "POST", body: form, signal: AbortSignal.timeout(90_000) });
      if (!response.ok) throw new Error("Transcription unavailable");
      const data = (await response.json()) as { transcript?: unknown };
      const transcript = typeof data.transcript === "string" ? data.transcript.trim() : "";
      if (!transcript) throw new Error("Empty transcript");
      if (generation !== resetGenerationRef.current) return;
      setAnswer((prev) => `${prev}${prev ? " " : ""}${transcript}`);
      setStatusMessage("Transcript ready — edit it below if needed, then tap Evaluate.");
      document.getElementById("sim-answer")?.focus();
    } catch {
      if (generation !== resetGenerationRef.current) return;
      // Fall back to browser speech recognition (en-IN) and let the
      // student speak again; typed mode remains available too.
      setStatusMessage("Server transcription failed — switching to browser speech recognition. Please speak your answer again.");
      startBrowserRecognition();
    } finally {
      if (generation === resetGenerationRef.current) setIsTranscribing(false);
    }
  };

  const startListening = () => { void startRecording(); };

  const speakText = (text: string) => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window)
    ) {
      setStatusMessage(
        "Browser speech synthesis is unavailable on this device."
      );
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-IN";
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleTrackChange = (slug: string) => {
    stopListening();
    hasTrackedInterviewStartRef.current = false;
    setSelectedSlug(slug);
    const next = INTERVIEW_TRACKS.find((t) => t.slug === slug);
    if (
      difficulty !== "All" &&
      next &&
      !next.questions.some((q) => toDifficulty(q.difficulty) === difficulty)
    ) {
      setDifficulty("All");
    }
    setQuestionIndex(0);
    setAnswer("");
    setEvaluation(null);
    setShowFollowUp(false);
    setFlipped(false);
  };

  const handleNextQuestion = () => {
    stopListening();
    setQuestionIndex((i) => (i + 1) % pool.length);
    setAnswer("");
    setEvaluation(null);
    setShowFollowUp(false);
    setFlipped(false);
  };

  const handleReset = () => {
    // Invalidate any in-flight recording/transcription/scoring first,
    // then stop mic/recognition without merging interim text back in.
    resetGenerationRef.current += 1;
    interimRef.current = "";
    stopListening();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setAnswer("");
    setInterimText("");
    setEvaluation(null);
    setShowFollowUp(false);
    setFlipped(false);
    // Score rings zero via the evaluation effect above.
    setIsListening(false);
    setIsProcessing(false);
    setIsTranscribing(false);
    scoringRef.current = false;
    setRecordSecondsLeft(120);
    setMicUnavailable(false);
    setMode("voice");
    setFocusEvents({ tabBlur: 0, paste: 0 });
    hasTrackedInterviewStartRef.current = false;
    try { sessionStorage.removeItem("pp-sim-answer"); } catch { /* private mode */ }
    setStatusMessage("Answer cleared — ready to start again.");
  };

  const handleScore = async () => {
    if (scoringRef.current) return; // duplicate-submission guard
    stopListening();

    const combined = `${answer} ${interimText}`.trim();

    if (combined.length < 8) {
      setStatusMessage(
        "Speak or type at least a short explanation before scoring."
      );
      return;
    }
    if (combined.length > 6000) {
      setStatusMessage("Answer is too long to score. Keep it under 6,000 characters.");
      return;
    }

    setStatusMessage(null);
    const generation = resetGenerationRef.current;
    scoringRef.current = true;
    setIsProcessing(true);
    setAnswer(combined);
    setInterimText("");

    // Keyword scoring is always available locally and is the labelled
    // fallback whenever the AI route is unconfigured, rate-limited, or down.
    const fallback = evaluateAnswer(combined, question, track.slug === "hr");
    let result: EvaluationResult = fallback;

    try {
      const response = await fetch("/api/score/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.question, answer: combined }),
        signal: AbortSignal.timeout(25_000),
      });
      if (!response.ok) throw new Error("AI scoring unavailable");
      const data = (await response.json()) as Record<string, unknown>;
      const score = (value: unknown) =>
        typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 10
          ? Math.round(value * 10) / 10
          : null;
      const accuracy = score(data.accuracy);
      const depth = score(data.depth);
      const clarity = score(data.clarity);
      const feedback = typeof data.feedback === "string" ? data.feedback.trim() : "";
      const followUp = typeof data.followUp === "string" ? data.followUp.trim() : "";
      if (accuracy === null || depth === null || clarity === null || !feedback || !followUp) {
        throw new Error("Invalid AI scoring response");
      }
      result = {
        ...fallback,
        accuracy,
        depth,
        structure: clarity,
        overall: Math.round(((accuracy + depth + clarity) / 3) * 10) / 10,
        strengths: [],
        improvements: [],
        feedback,
        followUp,
        scoringMode: "ai",
      };
    } catch {
      result = fallback;
    }

    if (generation !== resetGenerationRef.current) return; // reset while scoring
    setEvaluation(result);
    recordAttempt(track.slug, result.overall);
    setShowFollowUp(true);
    scoringRef.current = false;
    setIsProcessing(false);
  };

  const primarySkill = resumeSkill.split(",")[0]?.trim();

  const resumeAwareFollowUp = evaluation?.followUp
    ? evaluation.followUp
    : primarySkill
      ? `${question.adaptiveFollowUp} (Resume probe: how does this apply to your ${primarySkill} project?)`
      : question.adaptiveFollowUp;

  return (
    <div
      className="room-panel pp-simulator rounded-3xl p-5 sm:p-8"
      onMouseEnter={() => setDemoHovered(true)}
      onMouseLeave={() => setDemoHovered(false)}
      onFocus={() => setDemoHovered(true)}
      onBlur={() => setDemoHovered(false)}
      onPointerDownCapture={() => { if (rotateDemo) setDemoInteracted(true); }}
      onKeyDownCapture={() => { if (rotateDemo) setDemoInteracted(true); }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Interactive browser demo • Zero install
          </span>

          <h3 className="mt-2 text-xl font-semibold text-ink sm:text-2xl">
            Try a Spoken or Typed Mock Interview Right Now
          </h3>
        </div>

        <div
          className="inline-flex rounded-xl border border-border bg-canvas p-1"
          role="group"
          aria-label="Answer input mode"
        >
          <button
            type="button"
            onClick={() => setMode("voice")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "voice"
                ? "bg-brand-700 text-white"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Mic className="h-3.5 w-3.5" aria-hidden="true" />
            Voice Mode
          </button>

          <button
            type="button"
            onClick={() => {
              stopListening();
              setMode("text");
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
              mode === "text"
                ? "bg-brand-700 text-white"
                : "text-ink-muted hover:text-ink"
            }`}
          >
            <Keyboard className="h-3.5 w-3.5" aria-hidden="true" />
            Typed Mode
          </button>
        </div>
      </div>

      <ol className="pp-steps mt-5" aria-label="Interview steps">
        {["Track", "Difficulty", "Resume skill", "Answer", "Evaluate"].map((label, i) => (
          <li key={label} className="pp-step"><span>{i + 1}</span>{label}</li>
        ))}
      </ol>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <div>
          <label
            htmlFor="sim-track"
            className="block text-xs font-bold text-ink-subtle"
          >
            1. Select Placement Track (9 Built-In)
          </label>

          <select
            id="sim-track"
            value={selectedSlug}
            onChange={(e) => handleTrackChange(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm font-semibold text-ink"
          >
            {INTERVIEW_TRACKS.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.name} ({t.category})
              </option>
            ))}
          </select>
        </div>


      <div>
        <DifficultySelect
          label="2. Choose difficulty"
          value={difficulty}
          counts={difficultyCounts}
          onChange={(d) => {
            stopListening();
            setDifficulty(d);
            setQuestionIndex(0);
            setAnswer("");
            setEvaluation(null);
            setShowFollowUp(false);
          }}
        />
      </div>

        <div className="lg:col-span-2">
          <label
            htmlFor="sim-resume"
            className="block text-xs font-bold text-ink-subtle"
          >
            3. Add optional resume skill context
          </label>

          <div className="relative mt-1.5">
            <FileText
              className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-ink-subtle"
              aria-hidden="true"
            />

            <input
              id="sim-resume"
              type="text"
              value={resumeSkill}
              onChange={(e) => setResumeSkill(e.target.value)}
              placeholder="e.g. React, Node.js, MongoDB, AWS"
              className="w-full rounded-xl border border-border bg-canvas py-2.5 pl-9 pr-3.5 text-sm text-ink"
            />
          </div>
        </div>
      </div>


      <div className="flip mt-5" data-flipped={flipped}>
       <div className="flip-inner">
        <div className="flip-face rounded-2xl p-5 text-[#F7FAF8]" style={{ background: "#084C38" }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-brand-700 px-2.5 py-0.5 text-xs font-semibold text-white">
              {track.shortName}
            </span>

            <span className="rounded-md bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-muted ring-1 ring-border">
              {toDifficulty(question.difficulty)}
            </span>

            <span className="font-mono text-xs text-ink-subtle">
              Q{(questionIndex % pool.length) + 1} / {pool.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => speakText(question.question)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-surface px-3 py-1.5 text-xs font-semibold text-brand-200 hover:bg-brand-50"
            >
              {isSpeaking ? (
                <>
                  <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                  Stop Audio
                </>
              ) : (
                <>
                  <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Read Aloud
                </>
              )}
            </button>

            {rotateDemo && (
              <button
                type="button"
                onClick={shuffleDemoQuestion}
                aria-label="Shuffle to a random question from another track"
                className="pp-shuffle-btn inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
              >
                <Shuffle key={shuffleSpin} className={`h-3.5 w-3.5 ${shuffleSpin ? "pp-shuffle-spin" : ""}`} aria-hidden="true" />
                Shuffle
              </button>
            )}
            <button
              type="button"
              onClick={handleNextQuestion}
              className="inline-flex items-center gap-1 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              Next Question
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          className="pp-demo-question mt-4"
          style={rotateDemo && demoHeight ? { height: demoHeight } : undefined}
          aria-live={rotateDemo && !demoInteracted ? "off" : "polite"}
        >
          {demoOutgoing && (
            <div className="pp-demo-layer pp-demo-out" aria-hidden="true">
              <p className="text-2xl font-semibold leading-snug sm:text-4xl">&ldquo;{demoOutgoing.text}&rdquo;</p>
              {demoOutgoing.meta && <p className="mt-3 text-xs font-semibold opacity-75">{demoOutgoing.meta}</p>}
            </div>
          )}
          <div ref={demoInnerRef} key={question.id} className={rotateDemo ? "pp-demo-layer pp-demo-in" : undefined}>
            <p className="text-2xl font-semibold leading-snug sm:text-4xl">
              &ldquo;{question.question}&rdquo;
            </p>
            {demoMeta && <p className="mt-3 text-xs font-semibold opacity-75">{demoMeta}</p>}
          </div>
        </div>
        <button type="button" onClick={() => setFlipped(true)} aria-expanded={flipped}
          className="mt-4 rounded-full border border-white/40 px-4 py-1.5 text-xs font-bold">
          Flip for a hint
        </button>
        </div>
        <div className="flip-face flip-back rounded-2xl border border-[rgba(8,76,56,.25)] bg-[#F7FAF8] p-5 text-[#084C38]">
          <p className="text-xs font-bold opacity-70">Hint — concepts to cover</p>
          <p className="mt-2 text-sm leading-relaxed">{question.keyConcepts.join(" · ")}</p>
          <p className="mt-3 text-sm leading-relaxed"><strong>Structure:</strong> {question.sampleOutline}</p>
          <button type="button" onClick={() => setFlipped(false)} aria-expanded={flipped}
            className="mt-4 rounded-full border border-[rgba(8,76,56,.4)] px-4 py-1.5 text-xs font-bold">
            Back to question
          </button>
        </div>
       </div>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="sim-answer"
            className="text-xs font-bold text-ink-subtle"
          >
            4. Answer the question — your transcript{" "}
            {mode === "voice"
              ? "(Record, tap Stop, then edit the transcript before Evaluate)"
              : "(Typed Accessibility Mode)"}
          </label>

          <span
            className="inline-flex items-center gap-1.5 text-[11px] text-ink-subtle"
            title="Informational session telemetry (FR9) — never punitive"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Focus log (info only): {focusEvents.tabBlur} blurs •{" "}
            {focusEvents.paste} pastes
          </span>
        </div>

        {micUnavailable && (
          <p className="mt-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-semibold text-ink" role="status">
            Microphone blocked or unsupported — type your answer in the text box below.
          </p>
        )}
        <textarea
          id="sim-answer"
          rows={compact ? 4 : 5}
          maxLength={6000}
          aria-label="Your answer"
          value={answer + (interimText ? ` ${interimText}` : "")}
          onChange={(e) => {
            const value = e.target.value;

            if (value.trim()) {
              trackInterviewStart("text");
            }

            interimRef.current = "";
            setInterimText("");
            setAnswer(value);
          }}
          onPaste={() =>
            setFocusEvents((prev) => ({
              ...prev,
              paste: prev.paste + 1,
            }))
          }
          placeholder={
            mode === "voice"
              ? "Click 'Start Speaking' below and explain your answer aloud — or type directly here..."
              : "Type your structured answer here (explain core concept, trade-offs, and an example)..."
          }
          className="mt-2 w-full rounded-2xl border border-border bg-canvas p-4 text-sm leading-relaxed text-ink placeholder:text-ink-subtle"
        />

        {statusMessage && (
          <p className="mt-2 text-xs font-medium text-saffron-700" role="status">
            {statusMessage}
          </p>
        )}

        <div className="mt-5 rounded-3xl px-4 py-5 text-center" style={{ background: "#084C38" }}>
          <div className="wave" data-live={isListening} aria-hidden="true">
            {levels.map((v, i) => (
              <span key={i} style={{ height: `${isListening ? 4 + v * 40 : 4}px` }} />
            ))}
          </div>
          <p className="mt-1 text-xs font-semibold text-[#F7FAF8]/80" role="status">
            {isTranscribing ? "Transcribing your answer…" : isProcessing ? "Checking your answer" : isListening ? `Recording — ${Math.floor(recordSecondsLeft / 60)}:${String(recordSecondsLeft % 60).padStart(2, "0")} left, tap Stop when done` : "Tap to answer"}
          </p>
        </div>
        <div className="mt-4 flex flex-col items-center justify-center gap-3">
          {mode === "voice" && (
            <button
              type="button"
              onClick={isListening ? stopRecording : startListening}
              aria-label={isProcessing ? "Checking your answer" : isListening ? "Stop" : "Tap to answer"}
              aria-pressed={isListening}
              disabled={isProcessing || isTranscribing}
              style={{color:"#084C38"}}
              className={`room-action mx-auto inline-flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-full px-2 text-center text-[10px] font-semibold leading-tight text-[#084C38] shadow-lg disabled:opacity-70 ${
                isListening ? "ring-4 ring-[#FF6B7A]/60" : ""
              }`}
            >
              {isProcessing ? <span className="h-8 w-8 animate-spin rounded-full border-4 border-[#084C38]/25 border-t-[#084C38]" aria-hidden="true" /> : isListening ? <Square className="h-8 w-8" aria-hidden="true" /> : <Mic className="h-10 w-10" aria-hidden="true" />}
              {isProcessing ? "Checking your answer" : isListening ? "Stop" : "Tap to answer"}
            </button>
          )}

          <p className="text-xs font-bold text-ink-subtle">5. Evaluate your answer</p>
          <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleScore}
            disabled={isProcessing || isTranscribing}
            aria-busy={isProcessing}
            className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-800 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Evaluate Against 0–10 Rubric
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm font-semibold text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset
          </button>
          </div>
          <p className="max-w-xl text-center text-xs leading-relaxed text-ink-subtle">
            AI scoring and transcription run only when the AI service is configured and
            available: then your audio and answer transcript are sent through our server to our
            AI provider, and audio is not stored by us. Otherwise your browser&apos;s speech
            recognition may be used and clearly labelled keyword-based practice feedback runs in
            your browser — it is not AI evaluation and is never presented as AI-generated. See
            the <Link href="/privacy/" className="font-bold underline">privacy page</Link>.
          </p>
        </div>
      </div>

      {evaluation && (
        <div className="mt-6 space-y-5 rounded-2xl border border-border bg-canvas p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-base font-semibold text-ink">
                Instant Diagnostic Rubric Preview
              </h4>

              <p className="text-xs text-ink-subtle">
                {evaluation.scoringMode === "ai"
                  ? `AI scoring (${evaluation.wordCount} words).`
                  : `Keyword-based practice feedback (${evaluation.wordCount} words) — AI scoring was unavailable, so this estimate was calculated in your browser. It is not AI evaluation.`}{" "}
                Formative coaching only. Use it to spot gaps, then re-answer aloud.
              </p>
            </div>

            <div className="rounded-xl bg-brand-700 px-4 py-2 text-center text-white">
              <div className="font-mono text-xl font-semibold">
                {evaluation.overall}/10
              </div>

              <div className="text-[10px] font-semibold text-brand-100">
                Composite
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3" aria-label="Scores">
            {[
              { label: "Accuracy", score: shown.accuracy },
              { label: "Depth", score: shown.depth },
              { label: "Clarity", score: shown.clarity },
            ].map((item) => {
              const r = 34, c = 2 * Math.PI * r;
              return (
              <div key={item.label} className="flex flex-col items-center rounded-xl border border-border bg-surface p-3.5 text-center">
                <svg width="88" height="88" viewBox="0 0 88 88" role="img" aria-label={`${item.label} ${item.score.toFixed(1)} out of 10`}>
                  <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(8,76,56,.12)" strokeWidth="8"/>
                  <circle cx="44" cy="44" r={r} fill="none" stroke="#084C38" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(10,item.score)/10)}
                    transform="rotate(-90 44 44)" style={{transition:"stroke-dashoffset .2s linear"}}/>
                  <text x="44" y="49" textAnchor="middle" fontSize="17" fontWeight="800" fill="#084C38">{item.score.toFixed(1)}</text>
                </svg>
                <span className="mt-1 text-xs font-bold text-ink-muted">{item.label} /10</span>
              </div>);})}
          </div>

          {evaluation.feedback && (
            <div className="rounded-xl border border-border bg-surface p-4">
              <h5 className="text-xs font-bold text-brand-200">
                AI Feedback
              </h5>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">{evaluation.feedback}</p>
            </div>
          )}

          {(evaluation.strengths.length > 0 || evaluation.improvements.length > 0) && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-surface p-4">
              <h5 className="text-xs font-bold text-brand-200">
                Strengths Detected
              </h5>

              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-muted">
                {evaluation.strengths.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-border bg-surface p-4">
              <h5 className="text-xs font-bold text-saffron-700">
                Actionable Improvements
              </h5>

              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink-muted">
                {evaluation.improvements.map((s, idx) => (
                  <li key={idx}>• {s}</li>
                ))}
              </ul>
            </div>
          </div>
          )}

          {showFollowUp && (
            <div className="rounded-xl border border-saffron-500/40 bg-saffron-50 p-4">
              <div className="text-[11px] font-bold text-saffron-700">
                Adaptive Follow-Up Probe
              </div>

              <p className="mt-1 text-sm font-bold text-ink">
                {resumeAwareFollowUp}
              </p>

              <p className="mt-2 text-xs leading-relaxed text-ink-muted">
                <strong>Model Answer Structure:</strong>{" "}
                {question.sampleOutline}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Link
              href={`/tracks/${track.slug}/`}
              className="text-xs font-bold text-brand-300 hover:underline"
            >
              Explore full {track.shortName} question bank &amp; syllabus →
            </Link>

            <a
              href="/mock-interview/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4634] px-4 py-2 text-xs font-bold text-white hover:bg-[#24503C]"
            >
              Run a full voice mock
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
