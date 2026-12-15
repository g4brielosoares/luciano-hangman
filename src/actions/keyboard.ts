/** Há um diálogo modal aberto: atalhos da tela por baixo devem ser ignorados. */
export function hasOpenDialog(): boolean {
  return document.querySelector('dialog[open]') !== null;
}

/** Tecla sem Ctrl/Alt/Meta (atalhos do navegador e do sistema passam direto). */
export function isPlainKey(event: KeyboardEvent): boolean {
  return !event.ctrlKey && !event.metaKey && !event.altKey;
}

/** O foco está num controle que já usa Enter/Espaço (botão, campo, rádio). */
export function isInteractiveTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement && target.closest('button, input, select, textarea, a') !== null
  );
}
