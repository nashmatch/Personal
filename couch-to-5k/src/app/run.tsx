/**
 * Run screen: designed to be read at a glance while moving.
 * The whole screen turns blue (WALK) or orange (RUN) with huge black text.
 * Distance and pace show "--" until GPS is added in Phase 2.
 */
import { router, useLocalSearchParams } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton } from '@/components/BigButton';
import { useRunSession } from '@/hooks/useRunSession';
import { useAppStore } from '@/store/appStore';
import { ON_INTERVAL, RUN_COLOR, WALK_COLOR } from '@/theme';
import { buildSegments, displayKind } from '@/timer/workout';
import { formatClock } from '@/utils/units';

const KEEP_AWAKE_TAG = 'run';

export default function RunScreen() {
  const params = useLocalSearchParams<{ week: string; day: string }>();
  const played = { week: Number(params.week), day: Number(params.day) };
  const segments = useMemo(() => buildSegments(played), [params.week, params.day]); // eslint-disable-line react-hooks/exhaustive-deps

  const { settings, completeWorkout } = useAppStore();
  const { snap, pause, resume, skip } = useRunSession({
    segments,
    voiceEnabled: settings.voiceCues,
    onFinished: () => completeWorkout(played),
  });

  // Keep the screen on while running (a setting; default on).
  useEffect(() => {
    if (!settings.keepAwake) return;
    void activateKeepAwakeAsync(KEEP_AWAKE_TAG);
    return () => void deactivateKeepAwake(KEEP_AWAKE_TAG);
  }, [settings.keepAwake]);

  const kind = displayKind(snap.segment.role);
  const bg = kind === 'RUN' ? RUN_COLOR : WALK_COLOR;
  const nextSeg = segments[snap.index + 1];

  const confirmEnd = () =>
    Alert.alert('End this run?', 'Your progress won’t advance.', [
      { text: 'Keep going', style: 'cancel' },
      { text: 'End run', style: 'destructive', onPress: () => router.back() },
    ]);

  // ---- Finished ----
  if (snap.finished) {
    return (
      <SafeAreaView style={[styles.screen, { backgroundColor: '#30D158' }]}>
        <View style={styles.center}>
          <Text style={styles.finishTitle}>RUN COMPLETE</Text>
          <Text style={styles.finishSub}>Total time {formatClock(snap.elapsedMs / 1000)}</Text>
          <Text style={styles.finishSub}>Progress saved — next workout unlocked.</Text>
        </View>
        <BigButton
          label="DONE"
          onPress={() => router.back()}
          background="#000"
          color="#fff"
          style={styles.finishButton}
        />
      </SafeAreaView>
    );
  }

  // ---- Running ----
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: bg }]}>
      <View style={styles.top}>
        <Text style={styles.small}>
          WEEK {played.week} · DAY {played.day}
        </Text>
        <Text style={styles.small}>
          {snap.index + 1} / {segments.length}
        </Text>
      </View>

      <View style={styles.center}>
        <Text style={styles.kind} accessibilityRole="header">
          {snap.paused ? 'PAUSED' : kind}
        </Text>
        <Text
          style={styles.time}
          numberOfLines={1}
          adjustsFontSizeToFit
          accessibilityLabel={`${Math.ceil(snap.remainingMs / 1000)} seconds left`}
        >
          {formatClock(Math.ceil(snap.remainingMs / 1000))}
        </Text>
        <Text style={styles.next}>
          {snap.paused
            ? `${kind} · tap RESUME`
            : nextSeg
              ? `NEXT: ${displayKind(nextSeg.role)} ${formatClock(nextSeg.seconds)}`
              : 'LAST INTERVAL'}
        </Text>
      </View>

      <View style={styles.stats}>
        <Stat label="ELAPSED" value={formatClock(snap.elapsedMs / 1000)} />
        <Stat label="DISTANCE" value="--" />
        <Stat label="PACE" value="--:--" />
      </View>

      <View style={styles.buttons}>
        <BigButton
          label={snap.paused ? 'RESUME' : 'PAUSE'}
          onPress={snap.paused ? resume : pause}
          background="#000"
          color="#fff"
          style={styles.flex}
        />
        <BigButton label="SKIP" onPress={skip} background="#000" color="#000" outline style={styles.flex} />
        <BigButton label="END" onPress={confirmEnd} background="#000" color="#000" outline style={styles.flex} />
      </View>
    </SafeAreaView>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 16, paddingBottom: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 8 },
  small: { color: ON_INTERVAL, fontSize: 16, fontWeight: '700', letterSpacing: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  kind: { color: ON_INTERVAL, fontSize: 88, fontWeight: '900', letterSpacing: 2 },
  time: {
    color: ON_INTERVAL,
    fontSize: 150,
    fontWeight: '900',
    fontVariant: ['tabular-nums'],
    width: '100%',
    textAlign: 'center',
  },
  next: { color: ON_INTERVAL, fontSize: 24, fontWeight: '800', marginTop: 4 },
  stats: { flexDirection: 'row', marginBottom: 16, gap: 8 },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { color: ON_INTERVAL, fontSize: 40, fontWeight: '900', fontVariant: ['tabular-nums'] },
  statLabel: { color: ON_INTERVAL, fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  buttons: { flexDirection: 'row', gap: 10 },
  flex: { flex: 1 },
  finishTitle: { color: '#000', fontSize: 56, fontWeight: '900' },
  finishSub: { color: '#000', fontSize: 22, fontWeight: '700', marginTop: 10 },
  finishButton: { minHeight: 96 },
});
