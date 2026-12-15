export type ScreenId = 'home' | 'setup' | 'game';
export type Overlay = 'options' | 'help';

const DEPTH: Record<ScreenId, number> = { home: 0, setup: 1, game: 2 };

interface HistoryState {
  screen: ScreenId;
  index: number;
}

/**
 * Telas por estado, espelhadas no History API: o "voltar" do navegador e do Android
 * funciona como o botão Voltar do jogo.
 */
class Navigation {
  screen = $state<ScreenId>('home');
  /** 1 = avançando (entra pela direita); -1 = voltando. */
  direction = $state<1 | -1>(1);
  overlay = $state<Overlay | null>(null);

  #stack: ScreenId[] = ['home'];
  #backInterceptor: (() => boolean) | null = null;
  #programmatic = false;

  constructor() {
    if (typeof window === 'undefined') return;
    history.replaceState({ screen: 'home', index: 0 } satisfies HistoryState, '');
    window.addEventListener('popstate', (event) => this.#onPopState(event));
  }

  go(target: ScreenId): void {
    const existing = this.#stack.indexOf(target);
    if (existing >= 0) {
      // Já está no histórico (ex.: jogo → menu): volta até ela.
      this.#programmatic = true;
      history.go(existing - (this.#stack.length - 1));
      return;
    }
    this.#stack.push(target);
    history.pushState({ screen: target, index: this.#stack.length - 1 } satisfies HistoryState, '');
    this.#show(target);
  }

  back(): void {
    if (this.#stack.length > 1) history.back();
  }

  open(overlay: Overlay): void {
    this.overlay = overlay;
  }

  close(): void {
    this.overlay = null;
  }

  /** A tela atual pode segurar o "voltar" (ex.: pausar o jogo em vez de sair). */
  interceptBack(handler: () => boolean): () => void {
    this.#backInterceptor = handler;
    return () => {
      if (this.#backInterceptor === handler) this.#backInterceptor = null;
    };
  }

  #onPopState(event: PopStateEvent): void {
    const state = event.state as HistoryState | null;
    const programmatic = this.#programmatic;
    this.#programmatic = false;

    if (!programmatic && this.#backInterceptor?.()) {
      // A tela tratou o "voltar": desfaz o recuo no histórico.
      history.go(1);
      return;
    }
    const index = state?.index ?? 0;
    this.#stack = this.#stack.slice(0, index + 1);
    this.#show(state?.screen ?? 'home');
  }

  #show(target: ScreenId): void {
    this.direction = DEPTH[target] >= DEPTH[this.screen] ? 1 : -1;
    this.overlay = null;
    this.screen = target;
  }
}

export const navigation = new Navigation();
