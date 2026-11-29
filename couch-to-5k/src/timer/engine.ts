/**
 * The interval timer engine.
 *
 * KEY IDEA: nothing here "counts". The clock state stores *timestamps*, and
 * every question ("which interval are we in? how long is left?") is answered by
 * comparing the current time with those timestamps. So it doesn't matter if the
 * app is suspended, the screen is locked, or the UI only ticks every 250 ms —
 * the moment we look again, the answer is correct.
 *
 * All functions are pure: they take `now` (milliseconds) as an argument and
 * return new objects. The UI layer decides what "now" is (see clock.ts).
 */
import type { Segment } from './workout';

export interface ClockState {
  /** When the run started (ms), or null before it starts. */
  startedAt: number | null;
  /** When the current pause began (ms), or null if running. */
  pausedAt: number | null;
  /** Total time spent paused in earlier pauses (ms). */
  pausedTotalMs: number;
  /** Workout time jumped over by "skip interval" (ms). */
  skippedMs: number;
}

export const initialClock = (): ClockState => ({
  startedAt: null,
  pausedAt: null,
  pausedTotalMs: 0,
  skippedMs: 0,
});

export const startClock = (now: number): ClockState => ({ ...initialClock(), startedAt: now });

export function pauseClock(c: ClockState, now: number): ClockState {
  if (c.startedAt === null || c.pausedAt !== null) return c;
  return { ...c, pausedAt: now };
}

export function resumeClock(c: ClockState, now: number): ClockState {
  if (c.pausedAt === null) return c;
  return { ...c, pausedAt: null, pausedTotalMs: c.pausedTotalMs + (now - c.pausedAt) };
}

/**
 * Milliseconds of *time actually spent moving* since the start: excludes
 * pauses and excludes time skipped over. This is the "elapsed" you see on screen.
 */
export function activeElapsedMs(c: ClockState, now: number): number {
  if (c.startedAt === null) return 0;
  const end = c.pausedAt ?? now;
  return Math.max(0, end - c.startedAt - c.pausedTotalMs);
}

/** How far into the *workout schedule* we are: active time plus anything skipped. */
export const positionMs = (c: ClockState, now: number): number =>
  activeElapsedMs(c, now) + c.skippedMs;

export interface Snapshot {
  /** Index into the segment list (the last one once finished). */
  index: number;
  segment: Segment;
  /** Time left in the current segment (ms). 0 when finished. */
  remainingMs: number;
  /** Time spent moving, excluding pauses and skips (ms). */
  elapsedMs: number;
  /** Position within the schedule (ms). */
  positionMs: number;
  totalMs: number;
  finished: boolean;
  paused: boolean;
}

/** Compute everything the UI needs to show, from timestamps alone. */
export function snapshot(segments: Segment[], c: ClockState, now: number): Snapshot {
  const totalMs = segments.reduce((sum, s) => sum + s.seconds * 1000, 0);
  const pos = Math.min(positionMs(c, now), totalMs);
  const finished = pos >= totalMs;

  let index = segments.length - 1;
  let segEnd = totalMs;
  if (!finished) {
    let acc = 0;
    for (let i = 0; i < segments.length; i++) {
      acc += segments[i].seconds * 1000;
      if (pos < acc) {
        index = i;
        segEnd = acc;
        break;
      }
    }
  }

  return {
    index,
    segment: segments[index],
    remainingMs: finished ? 0 : segEnd - pos,
    elapsedMs: activeElapsedMs(c, now),
    positionMs: pos,
    totalMs,
    finished,
    paused: c.pausedAt !== null,
  };
}

/**
 * Skip to the start of the next interval by adding the remaining time of the
 * current one to `skippedMs`. Skipping the last interval finishes the workout.
 */
export function skipInterval(segments: Segment[], c: ClockState, now: number): ClockState {
  const snap = snapshot(segments, c, now);
  if (snap.finished) return c;
  return { ...c, skippedMs: c.skippedMs + snap.remainingMs };
}
