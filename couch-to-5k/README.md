# Couch to 5K

Expo (React Native) + TypeScript running app. See **SETUP.md** to run it on your iPhone.

```
src/app/        Screens (expo-router): home, run
src/data/       trainingPlan.ts — the 9-week plan; edit this to change workouts
src/timer/      Timestamp-based interval engine, voice-cue planner, clock
src/voice/      iOS audio session (duck music) + text-to-speech
src/db/         expo-sqlite storage (settings, progress)
src/store/      App state (zustand)
src/theme/      Colours: WALK = blue, RUN = orange
src/utils/      km/mile, pace, time formatting
__tests__/      Jest tests for the plan, timer, cues, units
```

Build progress: **Phase 1 done** (plan, home, timer, voice). Next: GPS, summary/history, settings/simulate.
