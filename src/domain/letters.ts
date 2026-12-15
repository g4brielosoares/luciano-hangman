import type { Letter } from './types';

export const ALPHABET = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M',
  'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
] as const; // prettier-ignore

const LETTER_PATTERN = /^[A-Z]$/;
const DIACRITICS = /\p{Diacritic}/gu;

export function isLetter(value: string): value is Letter {
  return LETTER_PATTERN.test(value);
}

/**
 * Converte uma entrada qualquer (tecla, caractere) em Letter, ignorando caixa e acento.
 * Retorna null para o que não é letra: dígitos e símbolos não contam como chute.
 */
export function toLetter(value: string): Letter | null {
  const folded = foldChar(value);
  return isLetter(folded) ? folded : null;
}

/** Remove acento e põe em maiúscula um único caractere: "ç" → "C", "ã" → "A". */
export function foldChar(char: string): string {
  return char.normalize('NFD').replace(DIACRITICS, '').toUpperCase();
}
