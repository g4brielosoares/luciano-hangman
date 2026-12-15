import { describe, expect, it } from 'vitest';
import { en } from './en';
import { formatHintCents, plural } from './format';
import { detectLocale, isLocale } from './locale';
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
});

describe('formatação', () => {
  it('usa o separador decimal do idioma', () => {
    expect(formatHintCents('pt-BR', 42)).toBe('0,42');
    expect(formatHintCents('en', 142)).toBe('1.42');
  });

  it('plural simples', () => {
    expect(plural(1, 'dica', 'dicas')).toBe('dica');
    expect(plural(0, 'dica', 'dicas')).toBe('dicas');
  });
});
