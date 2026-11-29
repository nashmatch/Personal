/**
 * iOS audio session setup, so voice cues play OVER your music instead of
 * stopping it.
 *
 *  - interruptionMode 'duckOthers'  → other apps (Spotify, Apple Music, a
 *    podcast…) keep playing but get quieter while we speak.
 *  - playsInSilentMode              → cues are audible even with the mute switch on.
 *  - shouldPlayInBackground         → cues still work with the screen locked
 *    (together with the "audio" entry in UIBackgroundModes in app.json).
 *
 * Call once at app start.
 */
import { setAudioModeAsync } from 'expo-audio';

export async function configureAudioSession(): Promise<void> {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'duckOthers',
      allowsRecording: false,
      shouldPlayInBackground: true,
      shouldRouteThroughEarpiece: false,
    });
  } catch (e) {
    // Never crash the app over audio config; cues just might not duck.
    console.warn('Could not configure audio session', e);
  }
}
