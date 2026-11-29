import { DAYS_PER_WEEK, TOTAL_WEEKS, TRAINING_PLAN } from '@/data/trainingPlan';
import { buildSegments, nextPosition, totalSeconds } from '@/timer/workout';

describe('training plan', () => {
  it('has 9 weeks of 3 days', () => {
    expect(TRAINING_PLAN).toHaveLength(9);
    for (const w of TRAINING_PLAN) expect(w.days).toHaveLength(DAYS_PER_WEEK);
  });

  it('wraps every workout in a warm-up and cool-down', () => {
    const segs = buildSegments({ week: 1, day: 1 });
    expect(segs[0]).toEqual({ role: 'warmup', seconds: 300 });
    expect(segs[segs.length - 1]).toEqual({ role: 'cooldown', seconds: 300 });
    // 5 + 8 × (1:00 + 1:30) + 5 = 30 minutes
    expect(totalSeconds(segs)).toBe(30 * 60);
  });

  it('week 9 is a 30-minute run', () => {
    const segs = buildSegments({ week: 9, day: 3 });
    expect(segs.filter((s) => s.role === 'run')).toEqual([{ role: 'run', seconds: 1800 }]);
  });

  it('every interval is a positive whole number of seconds', () => {
    for (const w of TRAINING_PLAN)
      for (const d of w.days)
        for (const s of d.steps) expect(Number.isInteger(s.seconds) && s.seconds > 0).toBe(true);
  });
});

describe('nextPosition', () => {
  it('moves to the next day, then the next week', () => {
    expect(nextPosition({ week: 1, day: 1 })).toEqual({ week: 1, day: 2 });
    expect(nextPosition({ week: 1, day: 3 })).toEqual({ week: 2, day: 1 });
  });
  it('returns null after the final workout', () => {
    expect(nextPosition({ week: TOTAL_WEEKS, day: DAYS_PER_WEEK })).toBeNull();
  });
});
