import type { Locale } from './locale';

/** "1 dica" / "2 dicas". Basta singular e plural para português e inglês. */
export function plural(count: number, one: string, other: string): string {
  return count === 1 ? one : other;
}

export function formatInteger(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale).format(value);
}
