import type { SfxPreset, Tone } from './types';

/** Frequência a partir de semitons em relação ao Lá 440 Hz (0 = A4, 3 = C5). */
const note = (semitones: number) => 440 * 2 ** (semitones / 12);

const C4 = note(-9);
const C5 = note(3);
const E5 = note(7);
const G5 = note(10);
const C6 = note(15);
const E6 = note(19);
const G6 = note(22);
const C7 = note(27);

/** Sequência de notas curtas, uma após a outra. */
function arpeggio(
  freqs: readonly number[],
  wave: OscillatorType,
  step: number,
  duration: number,
  gain: number,
): Tone[] {
  return freqs.map((freq, i) => ({ wave, freq, start: i * step, duration, gain }));
}

/** Sons da interface e do jogo, em estilo chiptune. */
export const SFX = {
  /** Foco mudou (navegação por teclado, opção escolhida). */
  navigate: {
    tones: [{ wave: 'square', freq: C6, duration: 0.035, gain: 0.07 }],
    throttleMs: 30,
  },
  confirm: {
    tones: arpeggio([G5, C6], 'square', 0.05, 0.07, 0.09),
  },
  back: {
    tones: arpeggio([C6, G5], 'square', 0.05, 0.07, 0.08),
  },
  wrong: {
    tones: [
      { wave: 'sawtooth', freq: 220, to: 90, duration: 0.24, gain: 0.11 },
      { wave: 'square', freq: 110, to: 70, duration: 0.2, gain: 0.05 },
    ],
    throttleMs: 40,
  },
  repeated: {
    tones: [{ wave: 'triangle', freq: 180, to: 140, duration: 0.08, gain: 0.18 }],
    throttleMs: 60,
  },
  hint: {
    tones: arpeggio([C6, E6, G6, C7], 'triangle', 0.045, 0.09, 0.14),
  },
  noHints: {
    tones: arpeggio([C4, C4], 'square', 0.11, 0.07, 0.09),
  },
  /** Batimento grave: só resta uma tentativa. */
  lastChance: {
    tones: [
      { wave: 'sine', freq: 75, to: 55, start: 0.32, duration: 0.14, gain: 0.45 },
      { wave: 'sine', freq: 75, to: 55, start: 0.5, duration: 0.16, gain: 0.35 },
    ],
  },
  win: {
    tones: [
      ...arpeggio([C5, E5, G5], 'square', 0.1, 0.1, 0.09),
      { wave: 'square', freq: C6, start: 0.3, duration: 0.35, gain: 0.09 },
      { wave: 'triangle', freq: C4, start: 0.3, duration: 0.4, gain: 0.2 },
    ],
  },
  record: {
    tones: [
      ...arpeggio([C5, E5, G5, C6, E6, G6], 'square', 0.07, 0.08, 0.08),
      { wave: 'square', freq: C7, start: 0.42, duration: 0.5, gain: 0.07 },
      { wave: 'triangle', freq: C5, start: 0.42, duration: 0.55, gain: 0.18 },
      { wave: 'triangle', freq: G5, start: 0.42, duration: 0.55, gain: 0.12 },
    ],
  },
  lose: {
    tones: [
      { wave: 'sawtooth', freq: note(-2), to: note(-3), duration: 0.26, gain: 0.09 },
      { wave: 'sawtooth', freq: note(-3), to: note(-4), start: 0.3, duration: 0.26, gain: 0.09 },
      {
        wave: 'sawtooth',
        freq: note(-4),
        to: note(-9),
        start: 0.6,
        duration: 0.7,
        gain: 0.09,
        vibrato: { rate: 6, depth: 8 },
      },
    ],
  },
} as const satisfies Record<string, SfxPreset>;

/** Letra certa: uma nota por ocorrência, subindo. */
const CORRECT_SCALE = [C5, E5, G5, C6, E6, G6, C7];
const correctPresets = new Map<number, SfxPreset>();

export function correctSfx(occurrences: number): SfxPreset {
  const count = Math.min(Math.max(occurrences, 1), CORRECT_SCALE.length);
  let preset = correctPresets.get(count);
  if (!preset) {
    preset = {
      tones: arpeggio(CORRECT_SCALE.slice(0, count), 'square', 0.055, 0.09, 0.09),
      throttleMs: 40,
    };
    correctPresets.set(count, preset);
  }
  return preset;
}

export type SfxName = keyof typeof SFX;
