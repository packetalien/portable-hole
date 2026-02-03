import { describe, expect, it } from 'vitest';
import { basicLift, encumbranceLabel, encumbranceLevel } from './encumbrance';

describe('encumbrance helpers', () => {
  it('computes basic lift from ST', () => {
    expect(basicLift(10)).toBe(20);
    expect(basicLift(0)).toBe(0);
  });

  it('assigns encumbrance levels based on weight', () => {
    const st = 10; // BL = 20
    expect(encumbranceLevel(0, st)).toBe(0);
    expect(encumbranceLevel(20, st)).toBe(0);
    expect(encumbranceLevel(35, st)).toBe(1);
    expect(encumbranceLevel(50, st)).toBe(2);
    expect(encumbranceLevel(90, st)).toBe(3);
    expect(encumbranceLevel(150, st)).toBe(4);
    expect(encumbranceLevel(220, st)).toBe(5);
  });

  it('returns a readable label for each level', () => {
    expect(encumbranceLabel(0)).toBe('None');
    expect(encumbranceLabel(1)).toBe('Light');
    expect(encumbranceLabel(2)).toBe('Medium');
    expect(encumbranceLabel(3)).toBe('Heavy');
    expect(encumbranceLabel(4)).toBe('X-Heavy');
    expect(encumbranceLabel(5)).toBe('Over');
  });
});
