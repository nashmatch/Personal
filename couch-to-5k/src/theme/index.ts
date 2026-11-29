/**
 * Colors and type sizes. High contrast on purpose: you'll read this mid-run,
 * in sunlight, with sweat on the screen.
 *
 * WALK = blue, RUN = orange (a pair that stays distinguishable for most forms
 * of colour blindness). The big WALK/RUN word is also always shown, so colour is
 * never the only signal.
 */
import { useColorScheme } from 'react-native';

export const WALK_COLOR = '#3DA9FC';
export const RUN_COLOR = '#FF9F0A';
/** Text drawn ON the WALK/RUN colours. Black gives > 7:1 contrast on both. */
export const ON_INTERVAL = '#000000';

const dark = {
  bg: '#000000',
  card: '#1C1C1E',
  border: '#2C2C2E',
  text: '#FFFFFF',
  subtext: '#B0B0B8',
  primary: '#30D158', // "go" green for Start
  onPrimary: '#000000',
  danger: '#FF453A',
};

const light = {
  bg: '#FFFFFF',
  card: '#F2F2F7',
  border: '#D1D1D6',
  text: '#000000',
  subtext: '#48484A',
  primary: '#1F9D3F',
  onPrimary: '#FFFFFF',
  danger: '#C62828',
};

export type Colors = typeof dark;

/** The palette for the phone's current light/dark setting. */
export function useColors(): Colors {
  return useColorScheme() === 'light' ? light : dark;
}

/** Minimum size for anything tappable mid-run (Apple recommends 44; we go bigger). */
export const TAP_TARGET = 72;
