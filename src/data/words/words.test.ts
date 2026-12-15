import { describe, expect, it } from 'vitest';
import { createRound } from '../../domain/round';
import { WORD_LISTS } from './index';

describe.each(Object.entries(WORD_LISTS))('lista %s', (_, words) => {
  it('tem palavras', () => {
    expect(words.length).toBeGreaterThan(300);
  });

  it('não tem palavras repetidas (bug do original: 74 duplicatas na lista PT)', () => {
    const duplicates = words.filter((word, i) => words.indexOf(word) !== i);
    expect(duplicates).toEqual([]);
  });

  it('não tem duas palavras que ficam iguais sem acento', () => {
    const keys = words.map((word) => createRound(word, 9).key);
    const duplicates = keys.filter((key, i) => keys.indexOf(key) !== i);
    expect(duplicates).toEqual([]);
  });

  it('só usa letras minúsculas (com acento) e hífen, com pelo menos 3 caracteres', () => {
    const invalid = words.filter((word) => !/^[a-zà-ÿ-]{3,}$/u.test(word));
    expect(invalid).toEqual([]);
  });

  it('toda palavra vira uma rodada válida', () => {
    for (const word of words) expect(() => createRound(word, 9)).not.toThrow();
  });
});
