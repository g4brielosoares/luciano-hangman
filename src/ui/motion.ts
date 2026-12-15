import { prefersReducedMotion } from 'svelte/motion';

/** Espelho, em ms, dos tokens --dur-* (para transições do Svelte, que não leem CSS). */
const DURATIONS = { fast: 120, base: 220, slow: 420 } as const;

/** Duração respeitando "reduzir movimento" do sistema. */
export function duration(speed: keyof typeof DURATIONS): number {
  return prefersReducedMotion.current ? 0 : DURATIONS[speed];
}
