import { describe, expect, it } from 'vitest';
import { ALPHABET, foldChar, isLetter, toLetter } from './letters';

describe('letras', () => {
  it('o alfabeto tem as 26 letras', () => {
    expect(ALPHABET).toHaveLength(26);
  });

  it('aceita letras em qualquer caixa e ignora acento', () => {
    expect(toLetter('a')).toBe('A');
    expect(toLetter('Z')).toBe('Z');
    expect(toLetter('ç')).toBe('C');
    expect(toLetter('Ã')).toBe('A');
  });

  it('recusa dígitos, símbolos e textos (bug do original: qualquer caractere gastava tentativa)', () => {
    for (const value of ['5', '?', '-', ' ', '', 'ab', 'ñn']) expect(toLetter(value)).toBeNull();
  });

  it('foldChar mantém o que não é letra', () => {
    expect(foldChar('-')).toBe('-');
    expect(foldChar('é')).toBe('E');
  });

  it('isLetter só aceita A–Z maiúsculas', () => {
    expect(isLetter('A')).toBe(true);
    expect(isLetter('a')).toBe(false);
    expect(isLetter('Ç')).toBe(false);
  });
});
