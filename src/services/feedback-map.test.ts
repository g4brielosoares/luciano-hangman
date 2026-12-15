import { describe, expect, it } from 'vitest';
import type { GameEvent } from '../domain/types';
import { correctSfx, SFX } from './audio/sfx';
import { nextCombo, soundsFor, vibrationFor } from './feedback-map';

const EVENTS: GameEvent[] = [
  { type: 'letter-revealed', letter: 'A', positions: [1, 3] },
  { type: 'letter-missed', letter: 'Z', attemptsLeft: 5 },
  { type: 'letter-repeated', letter: 'Z' },
  { type: 'hint-used', letter: 'B', positions: [0] },
  { type: 'hint-unavailable' },
  { type: 'round-won', streak: 1, newRecord: false, hintRewardCents: 42 },
  { type: 'round-lost', word: 'CASA', hintRewardCents: 23 },
];

describe('som de cada evento', () => {
  it.each(EVENTS.map((event) => [event.type, event] as const))('%s tem som', (_, event) => {
    expect(soundsFor(event, 0).length).toBeGreaterThan(0);
  });

  it('letra certa toca uma nota por ocorrência', () => {
    const [cue] = soundsFor({ type: 'letter-revealed', letter: 'A', positions: [1, 3, 5] }, 0);
    expect(cue?.preset).toBe(correctSfx(3));
    expect(cue?.preset.tones).toHaveLength(3);
  });

  it('acertos seguidos sobem o tom, até um limite', () => {
    const revealed: GameEvent = { type: 'letter-revealed', letter: 'A', positions: [1] };
    const pitches = [0, 1, 2, 10, 20].map((combo) => soundsFor(revealed, combo)[0]?.pitch ?? 0);
    expect(pitches[1]).toBeGreaterThan(pitches[0] as number);
    expect(pitches[2]).toBeGreaterThan(pitches[1] as number);
    expect(pitches[3]).toBe(pitches[4]);
  });

  it('a última tentativa soma o batimento ao som de erro', () => {
    const cues = soundsFor({ type: 'letter-missed', letter: 'Z', attemptsLeft: 1 }, 0);
    expect(cues.map((cue) => cue.preset)).toEqual([SFX.wrong, SFX.lastChance]);
  });

  it('novo recorde tem fanfarra própria', () => {
    const cues = soundsFor(
      { type: 'round-won', streak: 3, newRecord: true, hintRewardCents: 42 },
      0,
    );
    expect(cues[0]?.preset).toBe(SFX.record);
  });
});

describe('combo', () => {
  it('sobe no acerto, zera no erro e no fim da palavra, e a dica não mexe', () => {
    const [revealed, missed, , hint, , won, lost] = EVENTS as [
      GameEvent,
      GameEvent,
      GameEvent,
      GameEvent,
      GameEvent,
      GameEvent,
      GameEvent,
    ];
    expect(nextCombo(revealed, 2)).toBe(3);
    expect(nextCombo(missed, 2)).toBe(0);
    expect(nextCombo(hint, 2)).toBe(2);
    expect(nextCombo(won, 2)).toBe(0);
    expect(nextCombo(lost, 2)).toBe(0);
  });
});

describe('vibração', () => {
  it('só em erro e no fim da palavra', () => {
    expect(EVENTS.filter((event) => vibrationFor(event)).map((event) => event.type)).toEqual([
      'letter-missed',
      'round-won',
      'round-lost',
    ]);
  });
});
