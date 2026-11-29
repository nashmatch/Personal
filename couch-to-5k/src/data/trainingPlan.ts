/**
 * The Couch to 5K training plan, stored as plain data so it is easy to edit.
 *
 * HOW TO EDIT
 *  - Each week has 3 days. Each day is a list of steps.
 *  - A step is `run(seconds)` or `walk(seconds)`. Use `mins(n)` for minutes.
 *  - `repeat(n, [steps...])` repeats a group of steps n times.
 *  - Every workout is automatically wrapped in a warm-up walk and a cool-down
 *    walk (see WARMUP_SECONDS / COOLDOWN_SECONDS below), so don't add those here.
 *
 * Nothing else in the app hard-codes the plan; change this file and the home
 * screen, run screen and voice cues all follow.
 */

export type StepKind = 'run' | 'walk';

/** One block of the editable plan (no warm-up/cool-down yet). */
export interface Step {
  kind: StepKind;
  seconds: number;
}

/** A repeat-group, used only while writing the plan below. */
type Entry = Step | Step[];

// --- tiny helpers so the plan below reads like a workout card -------------
const run = (seconds: number): Step => ({ kind: 'run', seconds });
const walk = (seconds: number): Step => ({ kind: 'walk', seconds });
const mins = (n: number): number => n * 60;

/** Repeat a group of steps `times` times (returns a flat list). */
const repeat = (times: number, group: Step[]): Step[] =>
  Array.from({ length: times }, () => group).flat();

/** Flatten a mix of single steps and repeat-groups into one list. */
const workout = (...entries: Entry[]): Step[] => entries.flat();

// --- warm-up / cool-down applied to every workout -------------------------
export const WARMUP_SECONDS = mins(5);
export const COOLDOWN_SECONDS = mins(5);

export interface Day {
  /** 1, 2 or 3 */
  day: number;
  steps: Step[];
}

export interface Week {
  /** 1-9 */
  week: number;
  days: Day[];
}

/** Build the three days of a week from three step lists. */
const week = (n: number, d1: Step[], d2: Step[] = d1, d3: Step[] = d1): Week => ({
  week: n,
  days: [
    { day: 1, steps: d1 },
    { day: 2, steps: d2 },
    { day: 3, steps: d3 },
  ],
});

// ---------------------------------------------------------------------------
// THE PLAN
// ---------------------------------------------------------------------------
export const TRAINING_PLAN: Week[] = [
  // Week 1: 60 s run / 90 s walk, 8 times
  week(1, workout(repeat(8, [run(60), walk(90)]))),

  // Week 2: 90 s run / 2 min walk, 6 times
  week(2, workout(repeat(6, [run(90), walk(mins(2))]))),

  // Week 3: 90 s run, 90 s walk, 3 min run, 3 min walk — twice
  week(3, workout(repeat(2, [run(90), walk(90), run(mins(3)), walk(mins(3))]))),

  // Week 4: 3 min, 90 s, 5 min, 2.5 min, 3 min, 90 s, 5 min
  week(
    4,
    workout(
      run(mins(3)), walk(90), run(mins(5)), walk(150),
      run(mins(3)), walk(90), run(mins(5)),
    ),
  ),

  // Week 5: the plan changes every day
  week(
    5,
    workout(run(mins(5)), walk(mins(3)), run(mins(5)), walk(mins(3)), run(mins(5))),
    workout(run(mins(8)), walk(mins(5)), run(mins(8))),
    workout(run(mins(20))),
  ),

  // Week 6
  week(
    6,
    workout(run(mins(5)), walk(mins(3)), run(mins(8)), walk(mins(3)), run(mins(5))),
    workout(run(mins(10)), walk(mins(3)), run(mins(10))),
    workout(run(mins(25))),
  ),

  // Weeks 7-9: one steady run, getting longer
  week(7, workout(run(mins(25)))),
  week(8, workout(run(mins(28)))),
  week(9, workout(run(mins(30)))),
];

export const TOTAL_WEEKS = TRAINING_PLAN.length;
export const DAYS_PER_WEEK = 3;
