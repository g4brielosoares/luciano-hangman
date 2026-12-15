import type { GameEvent } from '../../domain/types';

/** Evento de fim de rodada, exibido no diálogo de resultado. */
export type RoundOutcome = Extract<GameEvent, { type: 'round-won' | 'round-lost' }>;
