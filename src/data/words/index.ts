import { parseWordList } from '../../domain/words';
import type { WordLanguage } from '../../domain/types';
import en from './en.txt?raw';
import pt from './pt.txt?raw';

/** Listas de palavras por idioma. O tamanho vem da própria lista (nada fixo no código). */
export const WORD_LISTS: Readonly<Record<WordLanguage, readonly string[]>> = {
  pt: parseWordList(pt),
  en: parseWordList(en),
};
