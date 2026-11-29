/**
 * The app's single source of "now".
 *
 * Normally this is just Date.now(). For couch testing (and the Phase 4
 * simulate mode) you can set a time scale: at 10× every real second counts as
 * ten workout seconds, so a 30-minute run takes 3 minutes. Because the timer
 * engine only ever compares timestamps, speeding it up is just a different "now".
 */
let scale = 1;
let anchorReal = Date.now();
let anchorVirtual = Date.now();

/** Current (possibly sped-up) time in ms. */
export function now(): number {
  return anchorVirtual + (Date.now() - anchorReal) * scale;
}

/** Change the speed without making time jump: re-anchor at the current instant. */
export function setTimeScale(newScale: number): void {
  const current = now();
  anchorReal = Date.now();
  anchorVirtual = current;
  scale = newScale;
}

export const getTimeScale = (): number => scale;
