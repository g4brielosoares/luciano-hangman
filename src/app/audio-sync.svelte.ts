import { audio } from '../services/audio/engine';
import { feedback } from '../services/feedback.svelte';
import { game } from '../stores/game.svelte';
import { settings } from '../stores/settings.svelte';

const UNLOCK_EVENTS = ['pointerdown', 'keydown', 'touchstart'] as const;

/**
 * Liga o som ao app: libera o áudio no primeiro gesto, aplica volume/mudo salvos e
 * envia todo evento do jogo ao canal de feedback. Chame uma vez na raiz.
 */
export function connectAudio(): void {
  const unlock = () => audio.unlock();
  for (const type of UNLOCK_EVENTS) window.addEventListener(type, unlock, { capture: true });

  $effect(() => {
    audio.setVolume(settings.current.volume);
    audio.setMuted(settings.current.muted);
  });

  $effect(() => {
    const stop = game.onEvents((events) => feedback.handle(events));
    return () => {
      stop();
      for (const type of UNLOCK_EVENTS) window.removeEventListener(type, unlock, { capture: true });
    };
  });
}
