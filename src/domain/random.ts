import type { Rng } from './types';

/** Gerador padrão do navegador. */
export const defaultRng: Rng = Math.random;

/**
 * Gerador com semente (mulberry32): a mesma semente gera sempre a mesma sequência.
 * Usado nos testes e para fixar a palavra nos testes ponta a ponta.
 */
export function createSeededRng(seed: number): Rng {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Inteiro aleatório em [0, max). */
export function randomInt(rng: Rng, max: number): number {
  return Math.floor(rng() * max);
}

/** Item aleatório de uma lista não vazia. */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error('pick: lista vazia');
  return items[randomInt(rng, items.length)] as T;
}

/** Cópia embaralhada (Fisher–Yates). */
export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(rng, i + 1);
    [result[i], result[j]] = [result[j] as T, result[i] as T];
  }
  return result;
}
