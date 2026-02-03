/**
 * GURPS-style encumbrance (reference only; personal use).
 * Basic Lift = ST²/5 lbs. Encumbrance levels from Basic Set.
 */
export function basicLift(st) {
  if (st == null || st <= 0) return 0;
  return (st * st) / 5;
}

export function encumbranceLevel(weight, st) {
  const bl = basicLift(st);
  if (weight <= 0) return 0;
  if (weight <= bl) return 0;
  if (weight <= 2 * bl) return 1;
  if (weight <= 3 * bl) return 2;
  if (weight <= 6 * bl) return 3;
  if (weight <= 10 * bl) return 4;
  return 5;
}

export function encumbranceMoveMultiplier(level) {
  const table = { 0: 1, 1: 0.8, 2: 0.6, 3: 0.4, 4: 0.2, 5: 0.1 };
  return table[level] ?? 0.1;
}

export function encumbranceLabel(level) {
  const labels = ['None', 'Light', 'Medium', 'Heavy', 'X-Heavy', 'Over'];
  return labels[level] ?? 'Over';
}
