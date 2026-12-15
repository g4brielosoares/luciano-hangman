import { describe, expect, it } from 'vitest';
import { createSeededRng } from './random';
import { parseWordList, WordBag } from './words';

describe('parseWordList', () => {
  it('aceita CRLF sem deixar "\\r" na palavra (bug do original no Linux)', () => {
    expect(parseWordList('casa\r\nbola\r\n')).toEqual(['casa', 'bola']);
  });

  it('ignora linhas vazias e espaços nas pontas', () => {
    expect(parseWordList('\n  casa \n\n bola\n')).toEqual(['casa', 'bola']);
  });
});

describe('WordBag', () => {
  const words = ['a', 'b', 'c', 'd', 'e'];

  it('não repete palavra até a lista acabar (bug do original: sorteio com reposição)', () => {
    const bag = new WordBag(words, createSeededRng(3));
    const round = Array.from({ length: words.length }, () => bag.next());
    expect([...round].sort()).toEqual(words);
  });

  it('nunca repete a mesma palavra duas vezes seguidas, nem na virada da lista', () => {
    for (let seed = 0; seed < 50; seed++) {
      const bag = new WordBag(['x', 'y'], createSeededRng(seed));
      let previous = bag.next();
      for (let i = 0; i < 20; i++) {
        const current = bag.next();
        expect(current).not.toBe(previous);
        previous = current;
      }
    }
  });

  it('funciona com uma palavra só', () => {
    const bag = new WordBag(['único'], createSeededRng(1));
    expect([bag.next(), bag.next()]).toEqual(['único', 'único']);
  });

  it('recusa lista vazia', () => {
    expect(() => new WordBag([], createSeededRng(1))).toThrow();
  });
});
