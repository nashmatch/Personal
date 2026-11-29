/**
 * Decides WHAT to say and WHEN, from timer snapshots. Pure and testable —
 * the actual speaking happens in src/voice/speak.ts.
 */
import type { Snapshot } from './engine';
import type { Segment } from './workout';

/** Speak a duration naturally: "1 minute", "90 seconds", "2 and a half minutes". */
export function spokenDuration(seconds: number): string {
  if (seconds % 60 === 0) {
    const m = seconds / 60;
    return m === 1 ? '1 minute' : `${m} minutes`;
  }
  if (seconds > 120 && seconds % 30 === 0) return `${Math.floor(seconds / 60)} and a half minutes`;
  return `${seconds} seconds`;
}

/** The phrase spoken when a segment begins. */
export function segmentCue(seg: Segment): string {
  const d = spokenDuration(seg.seconds);
  switch (seg.role) {
    case 'warmup':
      return `Warm up. Walk for ${d}.`;
    case 'run':
      return `Start running for ${d}.`;
    case 'walk':
      return `Walk for ${d}.`;
    case 'cooldown':
      return `Cool down. Walk for ${d}.`;
  }
}

export const HALFWAY_CUE = 'Halfway there.';
export const COMPLETE_CUE = 'Run complete. Great job.';

/** What we've already announced, so each cue is spoken exactly once. */
export interface CueState {
  lastSegmentIndex: number; // -1 = nothing announced yet
  halfwaySpoken: boolean;
  completeSpoken: boolean;
}

export const initialCueState = (): CueState => ({
  lastSegmentIndex: -1,
  halfwaySpoken: false,
  completeSpoken: false,
});

/**
 * Given the latest snapshot, return the phrases to speak now plus the updated
 * state. If the app was suspended and several intervals passed, only the
 * CURRENT interval is announced (no spoken backlog).
 */
export function nextCues(
  segments: Segment[],
  state: CueState,
  snap: Snapshot,
): { phrases: string[]; state: CueState } {
  const phrases: string[] = [];
  const next = { ...state };

  if (snap.finished) {
    if (!state.completeSpoken) {
      phrases.push(COMPLETE_CUE);
      next.completeSpoken = true;
      next.lastSegmentIndex = snap.index;
    }
    return { phrases, state: next };
  }

  if (snap.index !== state.lastSegmentIndex) {
    phrases.push(segmentCue(segments[snap.index]));
    next.lastSegmentIndex = snap.index;
  }
  if (!state.halfwaySpoken && snap.positionMs >= snap.totalMs / 2) {
    phrases.push(HALFWAY_CUE);
    next.halfwaySpoken = true;
  }
  return { phrases, state: next };
}
