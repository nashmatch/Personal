# Running Couch to 5K on your iPhone (Xcode, free Apple ID)

Background GPS does **not** work in Expo Go, so you build the app yourself as a
"development build". You only do the native build once. After that, JS changes
reload instantly. (All native libraries for all four phases are already included,
so you won't need to rebuild for Phase 2/3 unless you change `app.json`.)

## One-time Mac setup

1. **Xcode** — install from the Mac App Store (it's large). Open it once and accept
   the license / let it install extra components.
2. **Node.js 20 or newer** — https://nodejs.org (the LTS installer is fine).
   Check with `node -v`.
3. **CocoaPods** — in Terminal: `sudo gem install cocoapods`
   (or `brew install cocoapods` if you use Homebrew).
4. **Your iPhone** — connect it with a cable, tap **Trust** on the phone, and
   unlock it. In Xcode: *Settings → Accounts → +* → sign in with your Apple ID.

## Get the code

```bash
git clone https://github.com/nashmatch/Personal
cd Personal
git checkout claude/couch-to-5k-app-bh1tev
cd couch-to-5k
npm install
```

## Pick your own app ID (required for signing)

Open `app.json` and change `ios.bundleIdentifier` from `com.yourname.couchto5k`
to something unique to you, e.g. `com.austin.couchto5k`. Apple rejects IDs that
someone else already uses.

## Turn on Developer Mode on the iPhone

*Settings → Privacy & Security → Developer Mode → On*, then restart the phone and
confirm. (The switch only appears after the phone has been connected to Xcode.
If you don't see it, plug in, open Xcode, and try again.)

## First build

```bash
npx expo run:ios --device
```

Choose your iPhone when asked. This generates the `ios/` folder, installs pods,
and builds. The first build takes 5–15 minutes.

**If it stops with a signing error** (common the first time):

1. `open ios/Couchto5K.xcworkspace`
2. Click the **Couchto5K** project → target **Couchto5K** → **Signing & Capabilities**.
3. Tick **Automatically manage signing**, set **Team** to your *Personal Team*.
4. Press ▶ Run (or re-run the command above).

**First launch on the phone:** if iOS says "Untrusted Developer", go to
*Settings → General → VPN & Device Management → your Apple ID → Trust*.

## Day-to-day: two ways to run it

| Mode | Command | Use it for |
|---|---|---|
| **Debug (needs your Mac)** | `npx expo start --dev-client`, then open the app on the phone. Phone and Mac must be on the same Wi-Fi. | Couch testing, making changes |
| **Release (standalone)** | `npx expo run:ios --device --configuration Release` | **Outdoor runs.** The app contains its own code and works with the laptop at home. |

Free-Apple-ID builds **expire after 7 days**. Just re-run the build command to renew.

## Phase 1 test script (on the couch)

1. Home screen shows **Week 1 · Day 1** and a blue/orange bar of the workout.
2. Start some music, tap **Test voice cue** → you should hear "Start running for
   1 minute" **over** the music, with the music getting quieter (not stopping),
   then returning to full volume.
3. Turn the 10× speed switch on and tap **START RUN**. A 30-minute workout takes
   ~3 minutes. Check: screen colour flips blue/orange, countdown is correct, voice
   announces each interval, "Halfway there" fires near the middle, "Run complete"
   at the end.
4. Try **PAUSE / RESUME**, **SKIP**, **END**. Pausing should freeze the clock.
5. Finish a workout → Home should now say **Week 1 · Day 2**. Force-quit and
   reopen: it should still say Day 2.
6. With the mute switch on, cues should still be audible.

### What Phase 1 can't do yet
- Distance and pace show `--` (GPS arrives in Phase 2).
- With the screen **locked**, the timer stays correct (it's timestamp-based) and
  the screen is on by default during runs. But nothing keeps the app awake in the
  background until Phase 2's location tracking, so **spoken cues while locked are
  only dependable from Phase 2**. In Phase 1, leave the screen on.

## If music isn't ducking

Open `src/voice/speak.ts` and flip `USE_APP_AUDIO_SESSION` to `true`, then reload.
Tell me which behaviour you saw and I'll adjust.

## Developer commands

```bash
npm test          # timer / plan / unit tests
npm run typecheck # TypeScript check
```
