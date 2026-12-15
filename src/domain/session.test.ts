import { describe, expect, it } from 'vitest';
import { attemptsLeft, roundStatus } from './round';
import { DIFFICULTIES, MAX_ATTEMPTS } from './rules';
import { forfeit, hintsAvailable, nextRound, play, startSession } from './session';
import type { Command, DifficultyId, GameEvent, Letter, Session } from './types';

const rng = () => 0;

function newSession(difficulty: DifficultyId = 'easy', word = 'casa', streak = 0, best = 0) {
  return startSession({ language: 'pt', difficulty, streak, best }, word);
}

/** Aplica vários comandos e junta os eventos. "?" = dica, qualquer outra = letra. */
function run(session: Session, input: string) {
  const events: GameEvent[] = [];
  for (const char of input) {
    const command: Command =
      char === '?' ? { type: 'hint' } : { type: 'guess', letter: char as Letter };
    const result = play(session, command, rng);
    session = result.session;
    events.push(...result.events);
  }
  return { session, events };
}

const types = (events: readonly GameEvent[]) => events.map((event) => event.type);

describe('dificuldades (valores do original)', () => {
  it.each([
    ['easy', 9, 2],
    ['medium', 8, 1],
    ['hard', 7, 0],
  ] as const)('%s: %i tentativas, %i dicas', (difficulty, attempts, hints) => {
    expect(DIFFICULTIES[difficulty]).toEqual({ attempts, hints });
    const session = newSession(difficulty);
    expect(attemptsLeft(session.round)).toBe(attempts);
    expect(hintsAvailable(session)).toBe(hints);
  });

  it('o estágio da forca é absoluto: no Difícil o desenho já começa no estágio 7', () => {
    expect(MAX_ATTEMPTS).toBe(9);
    expect(attemptsLeft(newSession('hard').round)).toBe(7);
  });
});

describe('jogadas', () => {
  it('acerto emite letter-revealed com as posições', () => {
    const { events } = run(newSession(), 'A');
    expect(events).toEqual([{ type: 'letter-revealed', letter: 'A', positions: [1, 3] }]);
  });

  it('erro emite letter-missed com as tentativas restantes', () => {
    const { events } = run(newSession(), 'Z');
    expect(events).toEqual([{ type: 'letter-missed', letter: 'Z', attemptsLeft: 8 }]);
  });

  it('letra repetida emite letter-repeated sem penalidade', () => {
    const { session, events } = run(newSession(), 'ZZ');
    expect(types(events)).toEqual(['letter-missed', 'letter-repeated']);
    expect(attemptsLeft(session.round)).toBe(8);
  });

  it('dica gasta uma dica e revela a letra', () => {
    const { session, events } = run(newSession('easy'), '?');
    expect(types(events)).toEqual(['hint-used']);
    expect(hintsAvailable(session)).toBe(1);
  });

  it('sem dicas emite hint-unavailable e não muda nada', () => {
    const before = newSession('hard');
    const { session, events } = run(before, '?');
    expect(types(events)).toEqual(['hint-unavailable']);
    expect(session).toBe(before);
  });

  it('dica que completa a palavra dá vitória', () => {
    const { events } = run(newSession('easy', 'ovo'), 'O?');
    expect(types(events)).toEqual(['letter-revealed', 'hint-used', 'round-won']);
  });

  it('jogadas depois do fim da rodada são ignoradas', () => {
    const ended = run(newSession(), 'CAS').session;
    expect(play(ended, { type: 'guess', letter: 'Z' }, rng)).toEqual({
      session: ended,
      events: [],
    });
  });
});

describe('fim de rodada', () => {
  it('vitória: streak +1, recorde atualizado e +0,42 dica', () => {
    const { session, events } = run(newSession('easy', 'casa', 2, 2), 'CAS');
    expect(events.at(-1)).toEqual({
      type: 'round-won',
      streak: 3,
      newRecord: true,
      hintsEarned: 0,
    });
    expect(session).toMatchObject({ streak: 3, best: 3, hintCents: 242 });
  });

  it('vitória sem bater o recorde', () => {
    const { session, events } = run(newSession('easy', 'casa', 0, 5), 'CAS');
    expect(events.at(-1)).toMatchObject({ type: 'round-won', streak: 1, newRecord: false });
    expect(session.best).toBe(5);
  });

  it('derrota: streak zerado, recorde mantido e +0,23 dica', () => {
    const { session, events } = run(newSession('hard', 'casa', 4, 6), 'BDEFGHI');
    expect(events.at(-1)).toEqual({ type: 'round-lost', word: 'CASA', hintsEarned: 0 });
    expect(session).toMatchObject({ streak: 0, best: 6, hintCents: 23 });
  });

  it('avisa quando a recompensa completa uma dica inteira', () => {
    const almost = { ...newSession('easy', 'casa'), hintCents: 80 };
    const { session, events } = run(almost, 'CAS');
    expect(events.at(-1)).toMatchObject({ type: 'round-won', hintsEarned: 1 });
    expect(session.hintCents).toBe(122);
  });

  it('só ganha dica com saldo menor que 5 (original: if (dicas < 5))', () => {
    const at499 = { ...newSession('easy'), hintCents: 499 };
    const at500 = { ...newSession('easy'), hintCents: 500 };
    expect(run(at499, 'CAS').session.hintCents).toBe(541);
    expect(run(at500, 'CAS').session.hintCents).toBe(500);
  });

  it('desistir conta como derrota', () => {
    const { session, events } = forfeit(newSession('easy', 'casa', 3, 3));
    expect(types(events)).toEqual(['round-lost']);
    expect(session.streak).toBe(0);
    expect(roundStatus(session.round)).toBe('lost');
  });
});

describe('sessão entre palavras', () => {
  it('dicas, streak e recorde continuam; tentativas reiniciam', () => {
    const afterWin = run(newSession('medium'), 'ZCAS').session;
    const next = nextRound(afterWin, 'bola', 'pt');
    expect(next).toMatchObject({ streak: 1, best: 1, hintCents: 142 });
    expect(attemptsLeft(next.round)).toBe(8);
    expect(next.round.word).toBe('BOLA');
  });

  it('a próxima palavra pode vir em outro idioma, sem perder dicas nem streak', () => {
    const afterWin = run(newSession('medium'), 'ZCAS').session;
    const next = nextRound(afterWin, 'ball', 'en');
    expect(next).toMatchObject({ language: 'en', streak: 1, best: 1, hintCents: 142 });
    expect(next.round.word).toBe('BALL');
  });

  it('a sessão é JSON puro (pode ser salva e retomada)', () => {
    const session = run(newSession(), 'AZ').session;
    expect(JSON.parse(JSON.stringify(session))).toEqual(session);
  });
});

describe('regressão: bug da dica no original', () => {
  it('dica em A + digitar A em BANANA não dá vitória com B e N ocultos', () => {
    // rng 0.99 → última posição oculta → letra A.
    const start = newSession('easy', 'banana');
    const hinted = play(start, { type: 'hint' }, () => 0.99);
    expect(hinted.events).toMatchObject([{ type: 'hint-used', letter: 'A' }]);

    const { session, events } = run(hinted.session, 'A');
    expect(types(events)).toEqual(['letter-repeated']);
    expect(roundStatus(session.round)).toBe('playing');
  });

  it('e a palavra continua ganhável normalmente', () => {
    const hinted = play(newSession('easy', 'banana'), { type: 'hint' }, () => 0.99).session;
    expect(roundStatus(run(hinted, 'BN').session.round)).toBe('won');
  });
});
