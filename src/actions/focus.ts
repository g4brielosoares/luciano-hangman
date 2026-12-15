/**
 * Foca o elemento assim que ele monta. O `autofocus` do Svelte só foca quando nada tem
 * foco; na troca de telas, o botão da tela que sai ainda está com ele, e o foco se perdia.
 * Num diálogo fechado o elemento não pode receber foco: aí vale o `autofocus` nativo ao abrir.
 */
export function focusOnMount(node: HTMLElement, enabled = true): void {
  if (!enabled) return;
  queueMicrotask(() => {
    if (node.isConnected) node.focus({ preventScroll: true });
  });
}
