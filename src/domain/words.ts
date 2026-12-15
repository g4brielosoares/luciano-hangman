import { shuffle } from './random';
import type { Rng } from './types';

/** Lê uma lista de palavras em texto (uma por linha), aceitando quebras LF ou CRLF. */
export function parseWordList(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/**
 * Sorteio sem reposição ("saco embaralhado"): nenhuma palavra repete até a lista
 * acabar, e a última de uma volta nunca é a primeira da seguinte.
 */
export class WordBag {
  readonly #words: readonly string[];
  readonly #rng: Rng;
  #queue: string[] = [];
  #last: string | undefined;

  constructor(words: readonly string[], rng: Rng) {
    if (words.length === 0) throw new Error('WordBag: lista de palavras vazia');
    this.#words = words;
    this.#rng = rng;
  }

  next(): string {
    if (this.#queue.length === 0) this.#refill();
    const word = this.#queue.pop() as string;
    this.#last = word;
    return word;
  }

  #refill(): void {
    this.#queue = shuffle(this.#rng, this.#words);
    const top = this.#queue.length - 1;
    if (top > 0 && this.#queue[top] === this.#last) {
      [this.#queue[0], this.#queue[top]] = [this.#queue[top] as string, this.#queue[0] as string];
    }
  }
}
