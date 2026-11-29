/**
 * Root layout: runs once at app start.
 * Opens the database, loads saved progress/settings, sets up the audio session,
 * then shows the screens.
 */
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useAppStore } from '@/store/appStore';
import { useColors } from '@/theme';
import { configureAudioSession } from '@/voice/audioSession';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const ready = useAppStore((s) => s.ready);
  const hydrate = useAppStore((s) => s.hydrate);
  const colors = useColors();

  useEffect(() => {
    void configureAudioSession();
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        {/* Swiping back mid-run would be an easy accident; use the End button. */}
        <Stack.Screen name="run" options={{ gestureEnabled: false }} />
      </Stack>
    </>
  );
}
