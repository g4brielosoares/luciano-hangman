import type { GameEvent, Letter } from '../domain/types';
import { audio } from './audio/engine';
import { SFX, type SfxName } from './audio/sfx';
import { nextCombo, soundsFor, vibrationFor } from './feedback-map';
import { vibrate } from './haptics';

/**
 * Canal único de feedback: todo evento do jogo vira som, vibração e um sinal de
 * animação. Os componentes só observam os contadores abaixo.
 */
class Feedback {
  /** Muda a cada erro: a tela do boneco treme. */
  shake = $state(0);
  /** Tecla que deve balançar (letra repetida). */
  wiggle = $state<{ letter: Letter | null; count: number }>({ letter: null, count: 0 });

  #combo = 0;

  handle(events: readonly GameEvent[]): void {
    for (const event of events) {
      for (const cue of soundsFor(event, this.#combo)) audio.play(cue.preset, cue.pitch);
      this.#combo = nextCombo(event, this.#combo);

      const pattern = vibrationFor(event);
      if (pattern) vibrate(pattern);

      // O erro final não treme a tela: na derrota só o boneco balança.
      if (event.type === 'letter-missed' && event.attemptsLeft > 0) this.shake++;
      if (event.type === 'letter-repeated') {
        this.wiggle = { letter: event.letter, count: this.wiggle.count + 1 };
      }
    }
  }

  /** Sons da interface (botões, foco, opções). */
  ui(name: Extract<SfxName, 'navigate' | 'confirm' | 'back'>): void {
    audio.play(SFX[name]);
  }

  /** Clique no título (easter egg): cada clique sobe um pouco o tom; a virada toca uma fanfarra. */
  easterEgg(step: number, toggled: 'on' | 'off' | null): void {
    if (toggled === 'on') audio.play(SFX.record);
    else if (toggled === 'off') audio.play(SFX.back);
    else audio.play(SFX.navigate, 1 + step * 0.04);
  }

  /** Nova palavra: o combo recomeça. */
  reset(): void {
    this.#combo = 0;
  }
}

export const feedback = new Feedback();
