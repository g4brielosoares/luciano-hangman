export type ToastTone = 'info' | 'danger' | 'highlight';

export interface ToastItem {
  readonly id: number;
  readonly text: string;
  readonly tone: ToastTone;
}

const MAX_VISIBLE = 3;
const DISPLAY_MS = 2200;

/** Fila de mensagens curtas. Exibida por <ToastHost />. */
class Toasts {
  items = $state<ToastItem[]>([]);
  #nextId = 0;

  show(text: string, tone: ToastTone = 'info'): void {
    const id = ++this.#nextId;
    this.items = [...this.items, { id, text, tone }].slice(-MAX_VISIBLE);
    setTimeout(() => this.dismiss(id), DISPLAY_MS);
  }

  dismiss(id: number): void {
    this.items = this.items.filter((item) => item.id !== id);
  }
}

export const toasts = new Toasts();
