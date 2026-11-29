/** Distance/pace/time formatting. Internally everything is metres and seconds. */
import type { Units } from '@/store/appStore';

const METERS_PER_KM = 1000;
const METERS_PER_MILE = 1609.344;

export const unitLabel = (u: Units): string => (u === 'km' ? 'km' : 'mi');

/** metres → km or miles (a number). */
export const toUnit = (meters: number, u: Units): number =>
  meters / (u === 'km' ? METERS_PER_KM : METERS_PER_MILE);

/** "2.35" (2 decimals). */
export const formatDistance = (meters: number, u: Units): string => toUnit(meters, u).toFixed(2);

/** 754 → "12:34", 3725 → "1:02:05". */
export function formatClock(totalSeconds: number): string {
  const t = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

/** Pace as "m:ss" per km/mi, or "--:--" when there's no usable data. */
export function formatPace(secondsPerMeter: number | null, u: Units): string {
  if (!secondsPerMeter || !isFinite(secondsPerMeter) || secondsPerMeter <= 0) return '--:--';
  const perUnit = secondsPerMeter * (u === 'km' ? METERS_PER_KM : METERS_PER_MILE);
  if (perUnit > 60 * 60) return '--:--'; // slower than an hour per unit = standing still
  return formatClock(Math.round(perUnit));
}
