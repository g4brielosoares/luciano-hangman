import { en } from './en';
import { detectLocale, type Locale } from './locale';
import { ptBR, type Messages } from './pt-BR';

const DICTIONARIES: Record<Locale, Messages> = { 'pt-BR': ptBR, en };

/** Idiomas das palavras e da interface, sempre escritos na própria língua. */
export const LANGUAGE_NAMES = { pt: 'Português', en: 'English' } as const;

/**
 * Idioma atual da interface. `i18n.t` é reativo: componentes que leem
 * `i18n.t.algo` atualizam sozinhos quando o idioma muda.
 */
class I18n {
  locale = $state<Locale>(detectLocale(globalThis.navigator?.languages ?? []));
  readonly t: Messages = $derived(DICTIONARIES[this.locale]);

  setLocale(locale: Locale): void {
    this.locale = locale;
  }
}

export const i18n = new I18n();

/** Mantém <html lang>, o título da aba e a descrição em sincronia com o idioma. */
export function syncDocumentLanguage(): void {
  $effect(() => {
    document.documentElement.lang = i18n.locale;
    document.title = i18n.t.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', i18n.t.meta.description);
  });
}
