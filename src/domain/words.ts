import { pick } from './random';
import type { Rng } from './types';

/** Lê uma lista de palavras em texto (uma por linha), aceitando quebras LF ou CRLF. */
export function parseWordList(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

/** Estado salvável do sorteio: as palavras já usadas no ciclo atual e a última sorteada. */
export interface BagState {
  readonly used: readonly string[];
  readonly last?: string | undefined;
}

/**
 * Sorteio sem reposição ("saco embaralhado"): nenhuma palavra repete até todas terem
 * saído. Aí começa um novo ciclo com a lista inteira, então o jogo nunca acaba, e a
 * última de um ciclo nunca é a primeira do seguinte.
 *
 * O estado pode ser salvo e retomado (o jogador não revê palavras entre visitas). Palavras
 * salvas que saíram da lista são ignoradas; palavras novas entram como ainda não usadas.
 */
export class WordBag {
  readonly #words: readonly string[];
  readonly #rng: Rng;
  readonly #used: Set<string>;
  #last: string | undefined;

  constructor(words: readonly string[], rng: Rng, state?: BagState) {
    if (words.length === 0) throw new Error('WordBag: lista de palavras vazia');
    this.#words = [...new Set(words)];
    this.#rng = rng;
    const known = new Set(this.#words);
    this.#used = new Set(state?.used.filter((word) => known.has(word)));
    this.#last = state?.last !== undefined && known.has(state.last) ? state.last : undefined;
  }

  next(): string {
    let pool = this.#words.filter((word) => !this.#used.has(word));
    if (pool.length === 0) {
      // Todas já saíram: novo ciclo, sem repetir a última logo em seguida.
      this.#used.clear();
      pool =
        this.#words.length > 1
          ? this.#words.filter((word) => word !== this.#last)
          : [...this.#words];
    }
    const word = pick(this.#rng, pool);
    this.#used.add(word);
    this.#last = word;
    return word;
  }

  /** Para salvar e retomar depois (JSON puro). */
  get state(): BagState {
    return { used: [...this.#used], last: this.#last };
  }
}
