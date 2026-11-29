/**
 * App-wide state (zustand), saved to SQLite so it survives restarts.
 * Holds: where you are in the plan, and your settings.
 */
import { create } from 'zustand';
import { kvGet, kvSet } from '@/db';
import { nextPosition, type Position } from '@/timer/workout';

export type Units = 'km' | 'mi';

export interface Settings {
  units: Units;
  voiceCues: boolean;
  keepAwake: boolean;
}

const DEFAULT_SETTINGS: Settings = { units: 'km', voiceCues: true, keepAwake: true };
const START: Position = { week: 1, day: 1 };

/** True if `a` comes at or after `b` in the program. */
const atOrAfter = (a: Position, b: Position): boolean =>
  a.week > b.week || (a.week === b.week && a.day >= b.day);

interface AppState {
  ready: boolean;
  position: Position; // the workout that's "up next"
  programComplete: boolean;
  settings: Settings;

  hydrate: () => Promise<void>;
  setPosition: (p: Position) => void;
  /** Call when a workout is finished: advances progress if appropriate. */
  completeWorkout: (played: Position) => void;
  updateSettings: (patch: Partial<Settings>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  position: START,
  programComplete: false,
  settings: DEFAULT_SETTINGS,

  hydrate: async () => {
    const [position, programComplete, settings] = await Promise.all([
      kvGet<Position>('position', START),
      kvGet<boolean>('programComplete', false),
      kvGet<Settings>('settings', DEFAULT_SETTINGS),
    ]);
    set({ position, programComplete, settings: { ...DEFAULT_SETTINGS, ...settings }, ready: true });
  },

  setPosition: (position) => {
    set({ position });
    void kvSet('position', position);
  },

  completeWorkout: (played) => {
    const { position } = get();
    // Re-running an earlier day shouldn't move you backwards.
    if (!atOrAfter(played, position)) return;
    const next = nextPosition(played);
    if (next) {
      set({ position: next });
      void kvSet('position', next);
    } else {
      set({ programComplete: true });
      void kvSet('programComplete', true);
    }
  },

  updateSettings: (patch) => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    void kvSet('settings', settings);
  },
}));
