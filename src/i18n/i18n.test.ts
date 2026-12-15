import { describe, expect, it } from 'vitest';
import { en } from './en';
import { plural } from './format';
import { detectLocale, isLocale, wordLanguageFor } from './locale';
import { ptBR } from './pt-BR';

/** Percorre o dicionário e devolve cada texto (chamando as funções com valores de exemplo). */
function allTexts(node: unknown, path = ''): [string, string][] {
  if (typeof node === 'string') return [[path, node]];
  if (typeof node === 'function') return [[path, String(node(2, 3))]];
  if (Array.isArray(node)) return node.flatMap((item, i) => allTexts(item, `${path}[${i}]`));
  return Object.entries(node as object).flatMap(([key, value]) =>
    allTexts(value, path ? `${path}.${key}` : key),
  );
}

describe('dicionários', () => {
  it.each([
    ['pt-BR', ptBR],
    ['en', en],
  ])('%s não tem texto vazio', (_, messages) => {
    const empty = allTexts(messages).filter(([, text]) => text.trim() === '');
    expect(empty).toEqual([]);
  });

  it('os dois idiomas têm as mesmas chaves e listas do mesmo tamanho', () => {
    const paths = (messages: object) => allTexts(messages).map(([path]) => path);
    expect(paths(en)).toEqual(paths(ptBR));
  });
});

describe('idioma', () => {
  it('detecta português em qualquer variante', () => {
    expect(detectLocale(['pt-BR'])).toBe('pt-BR');
    expect(detectLocale(['pt-PT', 'en'])).toBe('pt-BR');
    expect(detectLocale(['PT'])).toBe('pt-BR');
  });

  it('usa inglês para outros idiomas ou lista vazia', () => {
    expect(detectLocale(['es', 'pt'])).toBe('en');
    expect(detectLocale([])).toBe('en');
  });

  it('valida valores salvos', () => {
    expect(isLocale('pt-BR')).toBe(true);
    expect(isLocale('fr')).toBe(false);
    expect(isLocale(null)).toBe(false);
  });

  it('o idioma da interface decide o das palavras', () => {
    expect(wordLanguageFor('pt-BR')).toBe('pt');
    expect(wordLanguageFor('en')).toBe('en');
  });
});

describe('formatação', () => {
  it('plural simples', () => {
    expect(plural(1, 'dica', 'dicas')).toBe('dica');
    expect(plural(0, 'dica', 'dicas')).toBe('dicas');
  });
});
