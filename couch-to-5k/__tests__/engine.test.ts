import {
  pauseClock, resumeClock, skipInterval, snapshot, startClock,
} from '@/timer/engine';
import { initialCueState, nextCues, spokenDuration } from '@/timer/cues';
import type { Segment } from '@/timer/workout';

// warm-up 10 s, run 20 s, walk 30 s, cool-down 10 s  (70 s total)
const segs: Segment[] = [
  { role: 'warmup', seconds: 10 },
  { role: 'run', seconds: 20 },
  { role: 'walk', seconds: 30 },
  { role: 'cooldown', seconds: 10 },
];
const T0 = 1_000_000;
const s = (n: number) => n * 1000;

describe('engine', () => {
  it('finds the right interval and time remaining from timestamps alone', () => {
    const c = startClock(T0);
    const a = snapshot(segs, c, T0 + s(15));
    expect(a.index).toBe(1);
    expect(a.remainingMs).toBe(s(15));
    expect(snapshot(segs, c, T0 + s(30)).index).toBe(2); // boundary belongs to the next one
  });

  it('is correct after a long gap with no ticks (app suspended)', () => {
    const c = startClock(T0);
    expect(snapshot(segs, c, T0 + s(65)).index).toBe(3);
  });

  it('pausing freezes time and resuming continues where we left off', () => {
    let c = startClock(T0);
    c = pauseClock(c, T0 + s(5));
    expect(snapshot(segs, c, T0 + s(500)).elapsedMs).toBe(s(5)); // frozen
    c = resumeClock(c, T0 + s(100));
    expect(snapshot(segs, c, T0 + s(110)).elapsedMs).toBe(s(15));
    expect(snapshot(segs, c, T0 + s(110)).index).toBe(1);
  });

  it('skip jumps to the next interval without inflating elapsed time', () => {
    let c = startClock(T0);
    c = skipInterval(segs, c, T0 + s(4)); // 6 s left in warm-up
    const snap = snapshot(segs, c, T0 + s(4));
    expect(snap.index).toBe(1);
    expect(snap.remainingMs).toBe(s(20));
    expect(snap.elapsedMs).toBe(s(4));
  });

  it('finishes at the end and skipping the last interval finishes it', () => {
    const c = startClock(T0);
    expect(snapshot(segs, c, T0 + s(70)).finished).toBe(true);
    const near = skipInterval(segs, c, T0 + s(65));
    expect(snapshot(segs, near, T0 + s(65)).finished).toBe(true);
  });
});

describe('cues', () => {
  it('speaks natural durations', () => {
    expect(spokenDuration(60)).toBe('1 minute');
    expect(spokenDuration(90)).toBe('90 seconds');
    expect(spokenDuration(150)).toBe('2 and a half minutes');
    expect(spokenDuration(300)).toBe('5 minutes');
  });

  it('announces each interval, halfway, and completion exactly once', () => {
    const c = startClock(T0);
    let st = initialCueState();
    const said: string[] = [];
    for (let t = 0; t <= 75; t += 1) {
      const r = nextCues(segs, st, snapshot(segs, c, T0 + s(t)));
      st = r.state;
      said.push(...r.phrases);
    }
    expect(said).toEqual([
      'Warm up. Walk for 10 seconds.',
      'Start running for 20 seconds.',
      'Walk for 30 seconds.',
      'Halfway there.', // 35 s of 70
      'Cool down. Walk for 10 seconds.',
      'Run complete. Great job.',
    ]);
  });

  it('after a long suspension only the current interval is announced', () => {
    const c = startClock(T0);
    const r = nextCues(segs, initialCueState(), snapshot(segs, c, T0 + s(40)));
    expect(r.phrases).toEqual(['Walk for 30 seconds.', 'Halfway there.']);
  });
});
