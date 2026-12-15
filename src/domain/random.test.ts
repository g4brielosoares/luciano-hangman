import { describe, expect, it } from 'vitest';
import { createSeededRng, pick, randomInt, shuffle } from './random';

describe('aleatoriedade', () => {
  it('a mesma semente gera a mesma sequência', () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
  });

  it('gera valores em [0, 1)', () => {
    const rng = createSeededRng(7);
    for (let i = 0; i < 1000; i++) {
      const value = rng();
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThan(1);
    }
  });

  it('randomInt fica no intervalo', () => {
    expect(randomInt(() => 0, 5)).toBe(0);
    expect(randomInt(() => 0.9999, 5)).toBe(4);
  });

  it('shuffle é uma permutação e não altera a original', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const result = shuffle(createSeededRng(1), items);
    expect([...result].sort()).toEqual(items);
    expect(items).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('pick recusa lista vazia', () => {
    expect(() => pick(() => 0, [])).toThrow();
  });
});
