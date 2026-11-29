/**
 * Drives a workout: owns the clock state, ticks the UI, fires voice cues.
 *
 * The 250 ms interval below is ONLY a UI refresh. It never counts anything;
 * each tick asks the timer engine "given the timestamps, where are we now?".
 * If the app is suspended and the interval stops, the next tick (or the
 * AppState 'active' event) still shows the correct interval and time left.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { now } from '@/timer/clock';
import { initialCueState, nextCues } from '@/timer/cues';
import {
  pauseClock, resumeClock, skipInterval, snapshot, startClock,
  type ClockState, type Snapshot,
} from '@/timer/engine';
import type { Segment } from '@/timer/workout';
import { speak, stopSpeaking } from '@/voice/speak';

interface Options {
  segments: Segment[];
  voiceEnabled: boolean;
  /** Called once when the workout reaches the end. */
  onFinished: () => void;
}

export function useRunSession({ segments, voiceEnabled, onFinished }: Options) {
  // The clock lives in a ref (read by the interval) and mirrored by `snap` state (drives rendering).
  const clockRef = useRef<ClockState>(startClock(now()));
  const cueRef = useRef(initialCueState());
  const finishedRef = useRef(false);
  const voiceRef = useRef(voiceEnabled);
  voiceRef.current = voiceEnabled;
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  const [snap, setSnap] = useState<Snapshot>(() => snapshot(segments, clockRef.current, now()));

  /** Recompute everything from timestamps, speak any new cues. */
  const tick = useCallback(() => {
    const s = snapshot(segments, clockRef.current, now());
    setSnap(s);

    // Always advance cue state (even with voice off) so turning voice on mid-run
    // doesn't replay old cues.
    const { phrases, state } = nextCues(segments, cueRef.current, s);
    cueRef.current = state;
    if (phrases.length && voiceRef.current && !s.paused) void speak(phrases.join(' '));

    if (s.finished && !finishedRef.current) {
      finishedRef.current = true;
      onFinishedRef.current();
    }
  }, [segments]);

  useEffect(() => {
    tick();
    const id = setInterval(tick, 250);
    // Refresh the instant the app returns to the foreground.
    const sub = AppState.addEventListener('change', (st) => st === 'active' && tick());
    return () => {
      clearInterval(id);
      sub.remove();
      void stopSpeaking();
    };
  }, [tick]);

  const pause = useCallback(() => {
    clockRef.current = pauseClock(clockRef.current, now());
    tick();
  }, [tick]);

  const resume = useCallback(() => {
    clockRef.current = resumeClock(clockRef.current, now());
    tick();
  }, [tick]);

  const skip = useCallback(() => {
    clockRef.current = skipInterval(segments, clockRef.current, now());
    tick();
  }, [segments, tick]);

  return { snap, pause, resume, skip };
}
