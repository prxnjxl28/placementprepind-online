import type { TrackData } from "@/data/tracks";

export interface DemoEntry {
  trackSlug: string;
  trackShortName: string;
  questionId: string;
  questionIndexInTrack: number;
  companies: string[];
}

/** Flatten every track's real questions into one rotating demo pool. */
export function buildDemoPool(tracks: TrackData[]): DemoEntry[] {
  return tracks.flatMap((track) =>
    track.questions.map((q, i) => ({
      trackSlug: track.slug,
      trackShortName: track.shortName,
      questionId: q.id,
      questionIndexInTrack: i,
      companies: track.targetCompanies,
    }))
  );
}

/** Pick a random entry that is not the currently shown question. */
export function pickNextDemoEntry(
  pool: DemoEntry[],
  currentQuestionId: string,
  random: () => number = Math.random
): DemoEntry | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];
  let entry = pool[Math.floor(random() * pool.length) % pool.length];
  while (entry.questionId === currentQuestionId) {
    entry = pool[Math.floor(random() * pool.length) % pool.length];
  }
  return entry;
}

export interface AutoRotateState {
  enabled: boolean;
  hoveredOrFocused: boolean;
  interacted: boolean;
  hasAnswer: boolean;
  busy: boolean; // listening / processing / transcribing / speaking / flipped hint
  hasEvaluation: boolean;
  documentVisible: boolean;
  reducedMotion: boolean;
}

/** Auto-rotation only runs while the demo is untouched and on screen. */
export function shouldAutoRotate(s: AutoRotateState): boolean {
  return (
    s.enabled &&
    !s.hoveredOrFocused &&
    !s.interacted &&
    !s.hasAnswer &&
    !s.busy &&
    !s.hasEvaluation &&
    s.documentVisible &&
    !s.reducedMotion
  );
}

export const DEMO_ROTATE_MS = 6000;
