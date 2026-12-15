import type { GameEvent } from '../domain/types';
import { correctSfx, SFX } from './audio/sfx';
import type { SfxPreset } from './audio/types';

export interface SoundCue {
  readonly preset: SfxPreset;
  readonly pitch: number;
}

const COMBO_PITCH_STEP = 0.06; // ~1 semitom por acerto seguido
const COMBO_PITCH_MAX = 6;

/** Acertos seguidos: sobe a cada letra certa, zera no erro e no fim da palavra. */
export function nextCombo(event: GameEvent, combo: number): number {
  switch (event.type) {
    case 'letter-revealed':
      return combo + 1;
    case 'letter-missed':
    case 'round-won':
    case 'round-lost':
      return 0;
    default:
      return combo;
  }
}

/** Som de cada evento do jogo. `combo` é a sequência de acertos antes deste evento. */
export function soundsFor(event: GameEvent, combo: number): SoundCue[] {
  const plain = (preset: SfxPreset): SoundCue => ({ preset, pitch: 1 });

  switch (event.type) {
    case 'letter-revealed':
      return [
        {
          preset: correctSfx(event.positions.length),
          pitch: 1 + Math.min(combo, COMBO_PITCH_MAX) * COMBO_PITCH_STEP,
        },
      ];
    case 'letter-missed':
      return event.attemptsLeft === 1
        ? [plain(SFX.wrong), plain(SFX.lastChance)]
        : [plain(SFX.wrong)];
    case 'letter-repeated':
      return [plain(SFX.repeated)];
    case 'hint-used':
      return [plain(SFX.hint)];
    case 'hint-unavailable':
      return [plain(SFX.noHints)];
    case 'round-won':
      return [plain(event.newRecord ? SFX.record : SFX.win)];
    case 'round-lost':
      return [plain(SFX.lose)];
  }
}

/** Vibração (ms) para os eventos que pedem resposta física. */
export function vibrationFor(event: GameEvent): readonly number[] | null {
  switch (event.type) {
    case 'letter-missed':
      return [40];
    case 'round-lost':
      return [60, 80, 120];
    case 'round-won':
      return [30, 40, 30];
    default:
      return null;
  }
}
