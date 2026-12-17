/** Rounds up to a "nice" number: 1, 2 or 5 × 10^n. */
export function niceStep(raw: number): number {
  if (!(raw > 0)) return 1;
  const exp = 10 ** Math.floor(Math.log10(raw));
  const f = raw / exp;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * exp;
}

/**
 * Size of one square in the mode comparison, so that road fills about 20 squares.
 * Every mode uses the same unit, so square counts compare honestly.
 */
export function squareUnitKg(roadKg: number): number {
  return niceStep(roadKg / 20);
}

/** Average European passenger car, well-to-wheel, kg CO₂e per km (approximate). */
export const CAR_KG_PER_KM = 0.17;
