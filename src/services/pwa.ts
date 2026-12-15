/**
 * Registra o service worker (src/sw/service-worker.ts) para o jogo funcionar offline.
 * Só no build de produção: em desenvolvimento, o cache atrapalharia o recarregamento.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  // Depois do carregamento, para a instalação não disputar banda com a primeira tela.
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.warn('Service worker não registrado:', error);
    });
  });
}
