/**
 * Registra o service worker (src/sw/service-worker.ts) para o jogo funcionar offline.
 * Só no build de produção: em desenvolvimento, o cache atrapalharia o recarregamento.
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const register = () => {
    navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
      console.warn('Service worker não registrado:', error);
    });
  };
  // Depois do carregamento, para a instalação não disputar banda com a primeira tela.
  // O main.ts espera a tela inicial carregar antes de chamar isto, e o `load` pode já ter passado.
  if (document.readyState === 'complete') register();
  else addEventListener('load', register, { once: true });
}
