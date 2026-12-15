import type { WordLanguage } from '../domain/types';

export const LOCALES = ['pt-BR', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Português para qualquer variante de "pt" na lista do navegador; inglês para o resto. */
export function detectLocale(languages: readonly string[]): Locale {
  const first = languages[0]?.toLowerCase() ?? '';
  return first.startsWith('pt') ? 'pt-BR' : DEFAULT_LOCALE;
}

/** O idioma da interface também decide o das palavras sorteadas. */
export function wordLanguageFor(locale: Locale): WordLanguage {
  return locale === 'pt-BR' ? 'pt' : 'en';
}

export function isLocale(value: unknown): value is Locale {
  return LOCALES.includes(value as Locale);
}
