/**
 * Speaks voice cues with the system text-to-speech voice.
 *
 * DUCKING: by default we let iOS manage its own speech audio session
 * (`useApplicationAudioSession: false`). iOS then automatically lowers other
 * audio while a cue is spoken and restores it afterwards.
 *
 * If music is NOT ducked (or stops) on your phone, flip USE_APP_AUDIO_SESSION to
 * true: speech then uses the session configured in audioSession.ts, and we
 * explicitly activate/deactivate it around each cue to duck and release the music.
 */
import { setIsAudioActiveAsync } from 'expo-audio';
import * as Speech from 'expo-speech';

const USE_APP_AUDIO_SESSION = false;

export async function speak(text: string): Promise<void> {
  // Cut off anything still being said so cues never pile up.
  await Speech.stop();

  if (USE_APP_AUDIO_SESSION) {
    await setIsAudioActiveAsync(true).catch(() => {});
  }
  const release = () => {
    if (USE_APP_AUDIO_SESSION) setIsAudioActiveAsync(false).catch(() => {});
  };

  Speech.speak(text, {
    language: 'en-US',
    rate: 0.95,
    useApplicationAudioSession: USE_APP_AUDIO_SESSION,
    onDone: release,
    onStopped: release,
    onError: release,
  });
}

export const stopSpeaking = (): Promise<void> => Speech.stop();
