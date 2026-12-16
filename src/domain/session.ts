import {
  attemptsLeft,
  createRound,
  forfeitRound,
  guessLetter,
  revealHint,
  roundStatus,
} from './round';
import { DIFFICULTIES, HINT_COST_CENTS, HINT_REWARD_CENTS, HINT_REWARD_LIMIT_CENTS } from './rules';
import type {
  Command,
  DifficultyId,
  GameEvent,
  Letter,
  PlayResult,
  Rng,
  Round,
  Session,
  WordLanguage,
} from './types';

export interface SessionOptions {
  readonly language: WordLanguage;
  readonly difficulty: DifficultyId;
  /** Streak e recorde salvos da dificuldade escolhida. */
  readonly streak: number;
  readonly best: number;
}

/** Começa uma sessão: o saldo de dicas volta ao valor da dificuldade, como no original. */
export function startSession(options: SessionOptions, word: string): Session {
  const rules = DIFFICULTIES[options.difficulty];
  return {
    ...options,
    hintCents: rules.hints * HINT_COST_CENTS,
    round: createRound(word, rules.attempts),
  };
}

/**
 * Próxima palavra da sessão. Dicas, streak e recorde continuam; as tentativas reiniciam.
 * `language` é o idioma da palavra nova: se o jogador trocou o idioma no meio da rodada,
 * a palavra em andamento terminou no antigo e a sessão segue no novo a partir daqui.
 */
export function nextRound(session: Session, word: string, language: WordLanguage): Session {
  return {
    ...session,
    language,
    round: createRound(word, DIFFICULTIES[session.difficulty].attempts),
  };
}

export function hintsAvailable(session: Session): number {
  return Math.floor(session.hintCents / HINT_COST_CENTS);
}

/** Aplica um comando à sessão. Fora de uma rodada em andamento, não faz nada. */
export function play(session: Session, command: Command, rng: Rng): PlayResult {
  if (roundStatus(session.round) !== 'playing') return { session, events: [] };

  return command.type === 'guess' ? applyGuess(session, command.letter) : applyHint(session, rng);
}

/** Desistir conta como derrota: zera o streak e dá a recompensa de derrota. */
export function forfeit(session: Session): PlayResult {
  if (roundStatus(session.round) !== 'playing') return { session, events: [] };
  return settle(session, forfeitRound(session.round), []);
}

// ── Interno ──────────────────────────────────────────────────────────────────

function applyGuess(session: Session, letter: Letter): PlayResult {
  const { round, outcome } = guessLetter(session.round, letter);

  switch (outcome.kind) {
    case 'repeated':
      return { session, events: [{ type: 'letter-repeated', letter }] };
    case 'hit':
      return settle(session, round, [
        { type: 'letter-revealed', letter, positions: outcome.positions },
      ]);
    case 'miss':
      return settle(session, round, [
        { type: 'letter-missed', letter, attemptsLeft: attemptsLeft(round) },
      ]);
  }
}

function applyHint(session: Session, rng: Rng): PlayResult {
  if (session.hintCents < HINT_COST_CENTS) {
    return { session, events: [{ type: 'hint-unavailable' }] };
  }

  const hint = revealHint(session.round, rng);
  if (!hint) return { session, events: [] };

  return settle({ ...session, hintCents: session.hintCents - HINT_COST_CENTS }, hint.round, [
    { type: 'hint-used', letter: hint.letter, positions: hint.positions },
  ]);
}

/** Guarda a rodada nova e, se ela acabou, aplica streak, recorde e recompensa de dica. */
function settle(session: Session, round: Round, events: GameEvent[]): PlayResult {
  const status = roundStatus(round);
  if (status === 'playing') return { session: { ...session, round }, events };

  const reward = status === 'won' ? HINT_REWARD_CENTS.won : HINT_REWARD_CENTS.lost;
  const hintRewardCents = session.hintCents < HINT_REWARD_LIMIT_CENTS ? reward : 0;
  const hintCents = session.hintCents + hintRewardCents;
  const hintsEarned = hintsAvailable({ ...session, hintCents }) - hintsAvailable(session);

  if (status === 'won') {
    const streak = session.streak + 1;
    const newRecord = streak > session.best;
    return {
      session: { ...session, round, hintCents, streak, best: Math.max(streak, session.best) },
      events: [...events, { type: 'round-won', streak, newRecord, hintsEarned }],
    };
  }

  return {
    session: { ...session, round, hintCents, streak: 0 },
    events: [...events, { type: 'round-lost', word: round.word, hintsEarned }],
  };
}
