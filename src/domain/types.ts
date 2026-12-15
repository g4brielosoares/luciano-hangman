import type { ALPHABET } from './letters';

/** Letra jogável: A–Z, sem acento. */
export type Letter = (typeof ALPHABET)[number];

/** Idioma das palavras sorteadas (independente do idioma da interface). */
export type WordLanguage = 'pt' | 'en';

export type DifficultyId = 'easy' | 'medium' | 'hard';

export interface DifficultyRules {
  /** Tentativas por palavra. Também é o estágio inicial do desenho da forca. */
  readonly attempts: number;
  /** Dicas no início da sessão. */
  readonly hints: number;
}

/** Gerador de números aleatórios em [0, 1). Injetável para testes determinísticos. */
export type Rng = () => number;

export type RoundStatus = 'playing' | 'won' | 'lost';

/**
 * Estado de uma palavra em jogo. Guarda só o mínimo; tentativas restantes, letras
 * erradas e status são derivados (ver round.ts), então nunca ficam inconsistentes.
 * É JSON puro, para poder ser salvo e retomado.
 */
export interface Round {
  /** Forma exibida, em maiúsculas e com acentos: "AVIÃO". */
  readonly word: string;
  /** Forma comparável, alinhada caractere a caractere com `word`: "AVIAO". */
  readonly key: string;
  /** Tentativas com que a palavra começou. */
  readonly attempts: number;
  /** Todas as letras já usadas, em ordem (chutes e dicas). */
  readonly guessed: readonly Letter[];
  /** Subconjunto de `guessed` revelado por dica. */
  readonly hinted: readonly Letter[];
  /** O jogador desistiu: a rodada conta como derrota. */
  readonly forfeited: boolean;
}

/** Sessão de jogo: uma sequência de palavras com o mesmo idioma e dificuldade. */
export interface Session {
  readonly language: WordLanguage;
  readonly difficulty: DifficultyId;
  /** Saldo de dicas em centésimos (1,42 dica = 142), para evitar erro de ponto flutuante. */
  readonly hintCents: number;
  readonly streak: number;
  readonly best: number;
  readonly round: Round;
}

export type Command =
  { readonly type: 'guess'; readonly letter: Letter } | { readonly type: 'hint' };

/** O que aconteceu numa jogada. A interface traduz cada evento em som, animação e texto. */
export type GameEvent =
  | { readonly type: 'letter-revealed'; readonly letter: Letter; readonly positions: number[] }
  | { readonly type: 'letter-missed'; readonly letter: Letter; readonly attemptsLeft: number }
  | { readonly type: 'letter-repeated'; readonly letter: Letter }
  | { readonly type: 'hint-used'; readonly letter: Letter; readonly positions: number[] }
  | { readonly type: 'hint-unavailable' }
  | {
      readonly type: 'round-won';
      readonly streak: number;
      readonly newRecord: boolean;
      /** Dicas inteiras que a recompensa completou (o saldo fracionário não aparece). */
      readonly hintsEarned: number;
    }
  | { readonly type: 'round-lost'; readonly word: string; readonly hintsEarned: number };

export interface PlayResult {
  readonly session: Session;
  readonly events: readonly GameEvent[];
}
