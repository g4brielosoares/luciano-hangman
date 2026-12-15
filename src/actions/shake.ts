import type { Action } from 'svelte/action';
import { prefersReducedMotion } from 'svelte/motion';

const KEYFRAMES: Keyframe[] = [
  { transform: 'translateX(0)' },
  { transform: 'translateX(-6px) rotate(-0.6deg)' },
  { transform: 'translateX(5px) rotate(0.5deg)' },
  { transform: 'translateX(-4px)' },
  { transform: 'translateX(3px)' },
  { transform: 'translateX(0)' },
];

/**
 * Treme o elemento sempre que o valor muda (ex.: um contador de erros).
 * Desligado com "reduzir movimento".
 */
export const shake: Action<HTMLElement, number> = (node, initial) => {
  let last = initial;
  return {
    update(value) {
      if (value === last) return;
      last = value;
      if (prefersReducedMotion.current) return;
      node.animate(KEYFRAMES, { duration: 380, easing: 'cubic-bezier(0.36, 0.07, 0.19, 0.97)' });
    },
  };
};
