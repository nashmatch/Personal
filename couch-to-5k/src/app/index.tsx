/**
 * Home screen: where you are in the plan, what's next, and a Start button.
 * (Run history and "jump to any week" arrive in Phase 3.)
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BigButton } from '@/components/BigButton';
import { TOTAL_WEEKS } from '@/data/trainingPlan';
import { useAppStore } from '@/store/appStore';
import { setTimeScale } from '@/timer/clock';
import { buildSegments, describeWorkout } from '@/timer/workout';
import { useColors } from '@/theme';
import { speak } from '@/voice/speak';

export default function Home() {
  const c = useColors();
  const { position, programComplete } = useAppStore();
  const segments = buildSegments(position);
  const [fast, setFast] = useState(false);

  const startRun = () => {
    router.push({ pathname: '/run', params: { week: position.week, day: position.day } });
  };

  // PHASE 1 TEST HELPER: 10x speed makes a 30-minute workout take 3 minutes.
  // Replaced by the proper "simulate run" mode in Phase 4.
  const toggleFast = (on: boolean) => {
    setFast(on);
    setTimeScale(on ? 10 : 1);
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: c.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.kicker, { color: c.subtext }]}>
          {programComplete ? 'PROGRAM COMPLETE 🎉' : 'UP NEXT'}
        </Text>
        <Text style={[styles.title, { color: c.text }]}>
          Week {position.week} · Day {position.day}
        </Text>
        <Text style={[styles.sub, { color: c.subtext }]}>
          {describeWorkout(position)} · week {position.week} of {TOTAL_WEEKS}
        </Text>

        {/* The workout at a glance: a colour bar, one block per interval. */}
        <View style={styles.bar}>
          {segments.map((s, i) => (
            <View
              key={i}
              style={{
                flex: s.seconds,
                backgroundColor: s.role === 'run' ? '#FF9F0A' : '#3DA9FC',
                marginRight: i === segments.length - 1 ? 0 : 1,
              }}
            />
          ))}
        </View>
        <Text style={[styles.legend, { color: c.subtext }]}>
          Orange = run · Blue = walk (warm-up and cool-down are 5-minute walks)
        </Text>

        <BigButton
          label="START RUN"
          onPress={startRun}
          background={c.primary}
          color={c.onPrimary}
          style={{ marginTop: 28, minHeight: 96 }}
        />

        <View style={[styles.card, { backgroundColor: c.card }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>Testing helpers (Phase 1)</Text>
          <Text style={[styles.cardBody, { color: c.subtext }]}>
            Play some music, then tap the button to hear a cue duck it.
          </Text>
          <BigButton
            label="Test voice cue"
            onPress={() => void speak('Start running for 1 minute.')}
            background={c.text}
            color={c.bg}
            outline
            style={{ marginTop: 12 }}
          />
          <View style={styles.row}>
            <Text style={[styles.cardBody, { color: c.text, flex: 1 }]}>
              10× speed (a 30-minute run takes 3 minutes)
            </Text>
            <Switch value={fast} onValueChange={toggleFast} />
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: c.card }]}>
          <Text style={[styles.cardTitle, { color: c.text }]}>History</Text>
          <Text style={[styles.cardBody, { color: c.subtext }]}>
            Your past runs will appear here (coming in Phase 3).
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, paddingBottom: 48 },
  kicker: { fontSize: 14, fontWeight: '700', letterSpacing: 1.5, marginTop: 8 },
  title: { fontSize: 44, fontWeight: '900', marginTop: 4 },
  sub: { fontSize: 18, marginTop: 4, marginBottom: 20 },
  bar: { flexDirection: 'row', height: 36, borderRadius: 8, overflow: 'hidden' },
  legend: { fontSize: 13, marginTop: 8 },
  card: { borderRadius: 20, padding: 18, marginTop: 20 },
  cardTitle: { fontSize: 20, fontWeight: '800' },
  cardBody: { fontSize: 16, marginTop: 6 },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 16, gap: 12 },
});
