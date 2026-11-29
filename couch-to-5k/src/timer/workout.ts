/**
 * Turns a plan day into a list of timed "segments" the run screen can walk
 * through: warm-up, then each walk/run interval, then cool-down.
 * Pure functions only — no React, no device APIs — so they are easy to test.
 */
import {
  COOLDOWN_SECONDS,
  DAYS_PER_WEEK,
  TOTAL_WEEKS,
  TRAINING_PLAN,
  WARMUP_SECONDS,
  type Step,
} from '@/data/trainingPlan';

/** What a segment is, for voice cues and labels. */
export type SegmentRole = 'warmup' | 'run' | 'walk' | 'cooldown';

export interface Segment {
  role: SegmentRole;
  seconds: number;
}

/** The big on-screen word. Warm-up and cool-down are walking, so they show WALK. */
export type DisplayKind = 'WALK' | 'RUN';

export const displayKind = (role: SegmentRole): DisplayKind =>
  role === 'run' ? 'RUN' : 'WALK';

/** Position in the program. */
export interface Position {
  week: number; // 1..TOTAL_WEEKS
  day: number; // 1..DAYS_PER_WEEK
}

/** Build the full segment list for a given week/day. */
export function buildSegments(pos: Position): Segment[] {
  const week = TRAINING_PLAN.find((w) => w.week === pos.week);
  const day = week?.days.find((d) => d.day === pos.day);
  if (!day) throw new Error(`No workout for week ${pos.week} day ${pos.day}`);
  return [
    { role: 'warmup', seconds: WARMUP_SECONDS },
    ...day.steps.map((s: Step): Segment => ({ role: s.kind, seconds: s.seconds })),
    { role: 'cooldown', seconds: COOLDOWN_SECONDS },
  ];
}

/** Total workout length in seconds. */
export const totalSeconds = (segments: Segment[]): number =>
  segments.reduce((sum, s) => sum + s.seconds, 0);

/** The position after `pos`, or null if `pos` is the last workout (week 9, day 3). */
export function nextPosition(pos: Position): Position | null {
  if (pos.day < DAYS_PER_WEEK) return { week: pos.week, day: pos.day + 1 };
  if (pos.week < TOTAL_WEEKS) return { week: pos.week + 1, day: 1 };
  return null;
}

/** Short human description, e.g. "8 × run 1:00 / walk 1:30" is too fiddly, so we summarise. */
export function describeWorkout(pos: Position): string {
  const segs = buildSegments(pos);
  const runSecs = segs.filter((s) => s.role === 'run').reduce((a, s) => a + s.seconds, 0);
  const runCount = segs.filter((s) => s.role === 'run').length;
  const total = Math.round(totalSeconds(segs) / 60);
  const runMin = Math.round(runSecs / 60);
  return runCount === 1
    ? `${total} min total · one ${runMin}-minute run`
    : `${total} min total · ${runCount} runs, ${runMin} min of running`;
}
