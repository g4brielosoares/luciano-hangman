/** Vibração curta em celulares que suportam (Android). Silenciosa no resto. */
export function vibrate(pattern: number | readonly number[]): void {
  try {
    globalThis.navigator?.vibrate?.(pattern as number | number[]);
  } catch {
    // Sem suporte ou bloqueado pelo navegador: sem vibração.
  }
}
