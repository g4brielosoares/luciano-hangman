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

  it('nunca acaba: 10 000 sorteios, cada ciclo passa por todas as palavras uma vez', () => {
    const bag = new WordBag(words, createSeededRng(9));
    for (let cycle = 0; cycle < 2000; cycle++) {
      const drawn = Array.from({ length: words.length }, () => bag.next());
      expect([...drawn].sort()).toEqual(words);
    }
  });

  it('retoma o estado salvo: não repete o que já saiu no ciclo', () => {
    const first = new WordBag(words, createSeededRng(4));
    const seen = [first.next(), first.next()];
    const saved = JSON.parse(JSON.stringify(first.state));

    const resumed = new WordBag(words, createSeededRng(5), saved);
    const rest = Array.from({ length: words.length - seen.length }, () => resumed.next());
    expect([...seen, ...rest].sort()).toEqual(words);
  });

  it('com a lista alterada, ignora palavras removidas e sorteia as novas', () => {
    const saved = { used: ['a', 'b', 'removida'], last: 'removida' };
    const bag = new WordBag(['a', 'b', 'nova'], createSeededRng(2), saved);
    expect(bag.next()).toBe('nova');
    expect(bag.state).toEqual({ used: ['a', 'b', 'nova'], last: 'nova' });
  });

  it('ao fechar o ciclo, recomeça sem repetir a última', () => {
    const bag = new WordBag(['x', 'y', 'z'], createSeededRng(1), {
      used: ['x', 'y', 'z'],
      last: 'z',
    });
    expect(bag.next()).not.toBe('z');
    expect(bag.state.used).toHaveLength(1);
  });
});
