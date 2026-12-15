import { foldChar, isLetter } from './letters';
import { pick } from './random';
import type { Letter, Rng, Round, RoundStatus } from './types';

/**
 * Cria a rodada para uma palavra. Caracteres que não são letra (hífen, espaço)
 * já começam revelados e não contam para a vitória.
 */
export function createRound(word: string, attempts: number): Round {
  const chars = [...word.normalize('NFC').toUpperCase()];
  const key = chars.map((char) => {
    const folded = foldChar(char);
    if (folded.length !== 1) throw new Error(`Caractere não suportado em "${word}": "${char}"`);
    return folded;
  });
  if (!key.some(isLetter)) throw new Error(`Palavra sem letras: "${word}"`);

  return {
    word: chars.join(''),
    key: key.join(''),
    attempts,
    guessed: [],
    hinted: [],
    forfeited: false,
  };
}

// ── Leitura do estado (tudo derivado) ────────────────────────────────────────

/** Posições da palavra que contêm a letra. */
export function letterPositions(round: Round, letter: Letter): number[] {
  const positions: number[] = [];
  for (let i = 0; i < round.key.length; i++) if (round.key[i] === letter) positions.push(i);
  return positions;
}

export function isRevealed(round: Round, index: number): boolean {
  const char = round.key[index] ?? '';
  return !isLetter(char) || round.guessed.includes(char);
}

/** Letras chutadas que não estão na palavra, na ordem em que foram chutadas. */
export function wrongLetters(round: Round): Letter[] {
  return round.guessed.filter((letter) => !round.key.includes(letter));
}

/** Tentativas restantes. É também o estágio do desenho da forca (9 → 0). */
export function attemptsLeft(round: Round): number {
  return round.attempts - wrongLetters(round).length;
}

export function roundStatus(round: Round): RoundStatus {
  if (round.forfeited) return 'lost';
  if ([...round.key].every((_, i) => isRevealed(round, i))) return 'won';
  if (attemptsLeft(round) <= 0) return 'lost';
  return 'playing';
}

// ── Jogadas ──────────────────────────────────────────────────────────────────

export type GuessOutcome =
  | { readonly kind: 'repeated' }
  | { readonly kind: 'hit'; readonly positions: number[] }
  | { readonly kind: 'miss' };

export function guessLetter(round: Round, letter: Letter): { round: Round; outcome: GuessOutcome } {
  if (round.guessed.includes(letter)) return { round, outcome: { kind: 'repeated' } };

  const next = { ...round, guessed: [...round.guessed, letter] };
  const positions = letterPositions(round, letter);
  return {
    round: next,
    outcome: positions.length > 0 ? { kind: 'hit', positions } : { kind: 'miss' },
  };
}

/**
 * Revela uma letra oculta. Como no original, sorteia uma POSIÇÃO oculta (letras que
 * aparecem mais vezes têm mais chance) e revela todas as ocorrências da letra dela.
 * A letra passa a contar como usada, o que corrige o bug de contagem do original.
 */
export function revealHint(
  round: Round,
  rng: Rng,
): { round: Round; letter: Letter; positions: number[] } | null {
  const hiddenPositions = Array.from(round.key, (_, i) => i).filter((i) => !isRevealed(round, i));
  if (hiddenPositions.length === 0) return null;

  const letter = round.key[pick(rng, hiddenPositions)] as Letter;
  return {
    round: { ...round, guessed: [...round.guessed, letter], hinted: [...round.hinted, letter] },
    letter,
    positions: letterPositions(round, letter),
  };
}

export function forfeitRound(round: Round): Round {
  return { ...round, forfeited: true };
}
