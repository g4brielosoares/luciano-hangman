import type { DifficultyId, DifficultyRules } from './types';

/** Mesmos valores do jogo original em C++. */
export const DIFFICULTIES = {
  easy: { attempts: 9, hints: 2 },
  medium: { attempts: 8, hints: 1 },
  hard: { attempts: 7, hints: 0 },
} as const satisfies Record<DifficultyId, DifficultyRules>;

export const DIFFICULTY_IDS = Object.keys(DIFFICULTIES) as DifficultyId[];

/** Custo de uma dica, em centésimos. */
export const HINT_COST_CENTS = 100;

/** Recompensa ao fim de cada palavra (original: +0,42 na vitória e +0,23 na derrota). */
export const HINT_REWARD_CENTS = { won: 42, lost: 23 } as const;

/** Só se ganha dica enquanto o saldo for menor que 5 (original: `if (dicas < 5)`). */
export const HINT_REWARD_LIMIT_CENTS = 500;

/** Número de estágios do desenho da forca: de 9 (vazio) a 0 (boneco completo). */
export const MAX_ATTEMPTS = 9;
