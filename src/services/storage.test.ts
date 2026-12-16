import { describe, expect, it } from 'vitest';
import { play, startSession } from '../domain/session';
import { defaultSaveData, parseSaveData } from './storage';

const session = play(
  startSession({ language: 'pt', difficulty: 'easy', streak: 2, best: 4 }, 'avião'),
  { type: 'guess', letter: 'A' },
  () => 0,
).session;

describe('parseSaveData', () => {
  it('sem nada salvo usa o padrão, seguindo o idioma do navegador', () => {
    expect(parseSaveData(null, ['pt-BR']).settings.locale).toBe('pt-BR');
    expect(parseSaveData(null, ['en-US']).settings.locale).toBe('en');
  });

  it('JSON corrompido usa o padrão', () => {
    expect(parseSaveData('{oops', [])).toEqual(defaultSaveData());
  });

  it('versão desconhecida usa o padrão', () => {
    expect(parseSaveData(JSON.stringify({ version: 2, records: {} }), [])).toEqual(
      defaultSaveData(),
    );
  });

  it('lê de volta o que foi salvo, incluindo a rodada em andamento', () => {
    const data = {
      ...defaultSaveData(),
      records: {
        easy: { best: 4, streak: 2 },
        medium: { best: 9, streak: 0 },
        hard: { best: 1, streak: 1 },
      },
      settings: { locale: 'en', difficulty: 'hard', volume: 0.3, muted: true, lucianoMode: true },
      activeSession: session,
    } as const;
    expect(parseSaveData(JSON.stringify(data), [])).toEqual(data);
  });

  it('campos inválidos voltam ao padrão sem perder os válidos', () => {
    const raw = JSON.stringify({
      version: 1,
      records: { easy: { best: -1, streak: 'x' }, hard: { best: 7, streak: 3 } },
      settings: {
        locale: 'fr',
        // Campo antigo: o idioma das palavras agora segue o da interface.
        wordLanguage: 'pt',
        difficulty: 'impossível',
        volume: 4,
        muted: 'sim',
        lucianoMode: 1,
      },
    });
    const data = parseSaveData(raw, ['en']);
    expect(data.records).toEqual({
      easy: { best: 0, streak: 0 },
      medium: { best: 0, streak: 0 },
      hard: { best: 7, streak: 3 },
    });
    expect(data.settings).toEqual({
      locale: 'en',
      difficulty: 'medium',
      volume: 0.7,
      muted: false,
      lucianoMode: false,
    });
  });

  it('recorde nunca fica menor que o streak', () => {
    const raw = JSON.stringify({
      version: 1,
      records: { easy: { best: 2, streak: 5 } },
      settings: {},
    });
    expect(parseSaveData(raw, []).records.easy).toEqual({ best: 5, streak: 5 });
  });

  it('descarta rodada salva inválida', () => {
    const broken = { ...session, round: { ...session.round, guessed: ['a', '1'] } };
    const raw = JSON.stringify({ ...defaultSaveData(), activeSession: broken });
    expect(parseSaveData(raw, []).activeSession).toBeUndefined();
  });

  it('lê as palavras já sorteadas por idioma e descarta o que for inválido', () => {
    const raw = JSON.stringify({
      ...defaultSaveData(),
      wordBags: {
        pt: { used: ['casa', 'bola'], last: 'bola' },
        en: { used: ['ok', 3] },
        xx: { used: [] },
      },
    });
    expect(parseSaveData(raw, []).wordBags).toEqual({
      pt: { used: ['casa', 'bola'], last: 'bola' },
    });
  });

  it('saves antigos, sem palavras sorteadas, continuam válidos', () => {
    expect(parseSaveData(JSON.stringify(defaultSaveData()), []).wordBags).toBeUndefined();
  });
});
