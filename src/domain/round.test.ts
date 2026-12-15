import { describe, expect, it } from 'vitest';
import {
  attemptsLeft,
  createRound,
  forfeitRound,
  guessLetter,
  isRevealed,
  revealHint,
  roundStatus,
  wrongLetters,
} from './round';
import type { Letter, Round } from './types';

/** Dica que precisa existir no cenário do teste. */
function hintFor(round: Round, value: number) {
  const hint = revealHint(round, () => value);
  if (!hint) throw new Error('esperava uma dica');
  return hint;
}

/** Chuta várias letras em sequência. */
function guessAll(round: Round, letters: string): Round {
  return [...letters].reduce((r, letter) => guessLetter(r, letter as Letter).round, round);
}

describe('createRound', () => {
  it('guarda a palavra exibida com acento e a chave sem acento, alinhadas', () => {
    const round = createRound('avião', 9);
    expect(round.word).toBe('AVIÃO');
    expect(round.key).toBe('AVIAO');
  });

  it('começa sem letras usadas e jogando', () => {
    const round = createRound('casa', 8);
    expect(round.guessed).toEqual([]);
    expect(attemptsLeft(round)).toBe(8);
    expect(roundStatus(round)).toBe('playing');
  });

  it('hífen já começa revelado (bug do original: era preciso digitar "-")', () => {
    const round = createRound('guarda-chuva', 9);
    expect(isRevealed(round, 6)).toBe(true);
    expect(isRevealed(round, 0)).toBe(false);
  });

  it('recusa palavras sem letras', () => {
    expect(() => createRound('---', 9)).toThrow();
  });
});

describe('guessLetter', () => {
  it('acerto revela todas as ocorrências', () => {
    const { round, outcome } = guessLetter(createRound('banana', 9), 'A');
    expect(outcome).toEqual({ kind: 'hit', positions: [1, 3, 5] });
    expect([1, 3, 5].every((i) => isRevealed(round, i))).toBe(true);
    expect(attemptsLeft(round)).toBe(9);
  });

  it('erro gasta uma tentativa e entra na lista de erradas', () => {
    const { round, outcome } = guessLetter(createRound('banana', 9), 'Z');
    expect(outcome).toEqual({ kind: 'miss' });
    expect(attemptsLeft(round)).toBe(8);
    expect(wrongLetters(round)).toEqual(['Z']);
  });

  it('letra repetida não muda nada', () => {
    const first = guessLetter(createRound('banana', 9), 'Z').round;
    const { round, outcome } = guessLetter(first, 'Z');
    expect(outcome).toEqual({ kind: 'repeated' });
    expect(round).toBe(first);
  });

  it('"C" revela "Ç" (bug do original: palavras com ç eram impossíveis)', () => {
    const round = guessAll(createRound('berço', 9), 'BERCO');
    expect(roundStatus(round)).toBe('won');
  });
});

describe('roundStatus', () => {
  it('vence quando todas as letras estão reveladas', () => {
    expect(roundStatus(guessAll(createRound('casa', 9), 'CAS'))).toBe('won');
  });

  it('perde quando as tentativas acabam', () => {
    const round = guessAll(createRound('casa', 3), 'XYZ');
    expect(attemptsLeft(round)).toBe(0);
    expect(roundStatus(round)).toBe('lost');
  });

  it('desistir conta como derrota', () => {
    expect(roundStatus(forfeitRound(createRound('casa', 9)))).toBe('lost');
  });
});

describe('revealHint', () => {
  it('revela todas as ocorrências da letra e a marca como usada e como dica', () => {
    const { round, letter, positions } = hintFor(createRound('banana', 9), 0.2);
    expect(positions.length).toBeGreaterThan(0);
    expect(positions.every((i) => isRevealed(round, i))).toBe(true);
    expect(round.guessed).toContain(letter);
    expect(round.hinted).toEqual([letter]);
  });

  it('sorteia por posição oculta, como no original (letras mais frequentes têm mais chance)', () => {
    // BANANA: posições ocultas 0..5; a primeira é B, a última é A.
    expect(hintFor(createRound('banana', 9), 0).letter).toBe('B');
    expect(hintFor(createRound('banana', 9), 0.99).letter).toBe('A');
  });

  it('ignora posições já reveladas', () => {
    const round = guessAll(createRound('banana', 9), 'AN');
    expect(hintFor(round, 0.99).letter).toBe('B');
  });

  it('não há dica quando nada está oculto', () => {
    expect(revealHint(guessAll(createRound('casa', 9), 'CAS'), () => 0)).toBeNull();
  });
});
