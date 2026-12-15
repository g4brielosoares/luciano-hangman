import type { Locale } from './locale';

/** "1 dica" / "2 dicas". Basta singular e plural para português e inglês. */
export function plural(count: number, one: string, other: string): string {
  return count === 1 ? one : other;
}

/** Saldo de dica em centésimos → texto com o separador decimal do idioma ("0,42" / "0.42"). */
export function formatHintCents(locale: Locale, cents: number): string {
  return new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(cents / 100);
}

export function formatInteger(locale: Locale, value: number): string {
  return new Intl.NumberFormat(locale).format(value);
}
