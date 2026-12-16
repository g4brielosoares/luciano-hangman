import { DIFFICULTY_IDS } from '../domain/rules';
import type { DifficultyId, Session, WordLanguage } from '../domain/types';
import type { BagState } from '../domain/words';
import { detectLocale, isLocale, type Locale } from '../i18n/locale';

export const STORAGE_KEY = 'hangman:v1';

export interface RecordEntry {
  readonly best: number;
  readonly streak: number;
}

export interface Settings {
  /** Idioma da interface e também das palavras (ver wordLanguageFor). */
  readonly locale: Locale;
  readonly difficulty: DifficultyId;
  readonly volume: number;
  readonly muted: boolean;
  /** Easter egg: o boneco ganha o rosto do Luciano Hang (22 cliques no título). */
  readonly lucianoMode: boolean;
}

export interface SaveData {
  readonly version: 1;
  readonly records: Readonly<Record<DifficultyId, RecordEntry>>;
  readonly settings: Settings;
  /** Rodada em andamento, retomada ao reabrir o jogo. */
  readonly activeSession?: Session | undefined;
  /** Palavras já sorteadas no ciclo de cada idioma, para não repetirem entre visitas. */
  readonly wordBags?: Partial<Record<WordLanguage, BagState>> | undefined;
}

/** Valores da primeira visita: o idioma (interface e palavras) segue o navegador. */
export function defaultSaveData(languages: readonly string[] = []): SaveData {
  const locale = detectLocale(languages);
  return {
    version: 1,
    records: {
      easy: { best: 0, streak: 0 },
      medium: { best: 0, streak: 0 },
      hard: { best: 0, streak: 0 },
    },
    settings: {
      locale,
      difficulty: 'medium',
      volume: 0.7,
      muted: false,
      lucianoMode: false,
    },
  };
}

/**
 * Lê o que foi salvo. Campo a campo: o que estiver ausente ou inválido volta ao padrão,
 * sem perder o resto. JSON corrompido ou de outra versão vira o padrão inteiro.
 */
export function parseSaveData(raw: string | null, languages: readonly string[] = []): SaveData {
  const defaults = defaultSaveData(languages);
  if (!raw) return defaults;

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return defaults;
  }
  if (!isObject(data) || data['version'] !== 1) return defaults;

  const records = isObject(data['records']) ? data['records'] : {};
  const settings = isObject(data['settings']) ? data['settings'] : {};
  const fallback = defaults.settings;

  return {
    version: 1,
    records: Object.fromEntries(
      DIFFICULTY_IDS.map((id) => [id, parseRecord(records[id])]),
    ) as SaveData['records'],
    settings: {
      locale: isLocale(settings['locale']) ? settings['locale'] : fallback.locale,
      difficulty: isDifficulty(settings['difficulty'])
        ? settings['difficulty']
        : fallback.difficulty,
      volume: isNumberIn(settings['volume'], 0, 1) ? settings['volume'] : fallback.volume,
      muted: typeof settings['muted'] === 'boolean' ? settings['muted'] : fallback.muted,
      lucianoMode:
        typeof settings['lucianoMode'] === 'boolean'
          ? settings['lucianoMode']
          : fallback.lucianoMode,
    },
    activeSession: isSession(data['activeSession']) ? data['activeSession'] : undefined,
    wordBags: parseWordBags(data['wordBags']),
  };
}

/** Acesso ao localStorage. Se ele falhar (modo privado, cota cheia), o jogo segue sem salvar. */
export const storage = {
  load(): SaveData {
    try {
      return parseSaveData(localStorage.getItem(STORAGE_KEY), navigator.languages);
    } catch {
      return defaultSaveData(globalThis.navigator?.languages ?? []);
    }
  },

  save(data: SaveData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Sem armazenamento disponível: o jogo continua, só não persiste.
    }
  },
};

// ── Validação ────────────────────────────────────────────────────────────────

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isCount(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0;
}

function isNumberIn(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && value >= min && value <= max;
}

function isWordLanguage(value: unknown): value is WordLanguage {
  return value === 'pt' || value === 'en';
}

function isDifficulty(value: unknown): value is DifficultyId {
  return DIFFICULTY_IDS.includes(value as DifficultyId);
}

function parseRecord(value: unknown): RecordEntry {
  if (!isObject(value)) return { best: 0, streak: 0 };
  const best = isCount(value['best']) ? value['best'] : 0;
  const streak = isCount(value['streak']) ? value['streak'] : 0;
  return { best: Math.max(best, streak), streak };
}

function isLetterList(value: unknown): boolean {
  return (
    Array.isArray(value) && value.every((item) => typeof item === 'string' && /^[A-Z]$/.test(item))
  );
}

function isBagState(value: unknown): value is BagState {
  return (
    isObject(value) &&
    Array.isArray(value['used']) &&
    value['used'].every((word) => typeof word === 'string') &&
    (value['last'] === undefined || typeof value['last'] === 'string')
  );
}

/** Só os idiomas com estado válido; o resto recomeça um ciclo novo. */
function parseWordBags(value: unknown): SaveData['wordBags'] {
  if (!isObject(value)) return undefined;
  const entries = Object.entries(value).filter(
    (entry): entry is [WordLanguage, BagState] => isWordLanguage(entry[0]) && isBagState(entry[1]),
  );
  return entries.length > 0 ? Object.fromEntries(entries) : undefined;
}

function isSession(value: unknown): value is Session {
  if (!isObject(value) || !isObject(value['round'])) return false;
  const round = value['round'];
  return (
    isWordLanguage(value['language']) &&
    isDifficulty(value['difficulty']) &&
    isCount(value['hintCents']) &&
    isCount(value['streak']) &&
    isCount(value['best']) &&
    typeof round['word'] === 'string' &&
    typeof round['key'] === 'string' &&
    [...round['word']].length === round['key'].length &&
    isCount(round['attempts']) &&
    isLetterList(round['guessed']) &&
    isLetterList(round['hinted']) &&
    typeof round['forfeited'] === 'boolean'
  );
}
