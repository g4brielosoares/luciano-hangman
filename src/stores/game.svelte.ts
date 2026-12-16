import { WORD_LISTS } from '../data/words';
import { createSeededRng, defaultRng } from '../domain/random';
import { attemptsLeft, roundStatus } from '../domain/round';
import { forfeit, hintsAvailable, nextRound, play, startSession } from '../domain/session';
import type {
  Command,
  DifficultyId,
  GameEvent,
  Rng,
  RoundStatus,
  Session,
  WordLanguage,
} from '../domain/types';
import { WordBag } from '../domain/words';
import { persisted } from './persisted.svelte';
import { records } from './records.svelte';

type EventListener = (events: readonly GameEvent[]) => void;

/** `?seed=123` fixa a sequência de palavras e dicas (usado nos testes ponta a ponta). */
function createRng(): Rng {
  const seed = Number(new URLSearchParams(globalThis.location?.search).get('seed'));
  return Number.isInteger(seed) && seed > 0 ? createSeededRng(seed) : defaultRng;
}

/** Sessão de jogo atual: liga o domínio puro à persistência e à interface. */
class GameStore {
  session = $state<Session | null>(persisted.data.activeSession ?? null);

  readonly #rng = createRng();
  readonly #bags = new Map<WordLanguage, WordBag>();
  readonly #listeners = new Set<EventListener>();

  get status(): RoundStatus | null {
    return this.session ? roundStatus(this.session.round) : null;
  }

  get attemptsLeft(): number {
    return this.session ? attemptsLeft(this.session.round) : 0;
  }

  get hints(): number {
    return this.session ? hintsAvailable(this.session) : 0;
  }

  /** Há uma palavra em andamento que pode ser retomada. */
  get hasRoundInProgress(): boolean {
    return this.status === 'playing';
  }

  start(language: WordLanguage, difficulty: DifficultyId): void {
    const { streak, best } = records.get(difficulty);
    this.#commit(startSession({ language, difficulty, streak, best }, this.#draw(language)));
  }

  /** Próxima palavra, no idioma atual (pode ter mudado durante a palavra anterior). */
  next(language: WordLanguage): void {
    if (this.session) this.#commit(nextRound(this.session, this.#draw(language), language));
  }

  play(command: Command): void {
    if (!this.session) return;
    const result = play(this.session, command, this.#rng);
    this.#commit(result.session, result.events);
  }

  forfeit(): void {
    if (!this.session) return;
    const result = forfeit(this.session);
    this.#commit(result.session, result.events);
  }

  /** Encerra a sessão (voltar ao menu depois do resultado). */
  end(): void {
    this.session = null;
    persisted.update((data) => ({ ...data, activeSession: undefined }));
  }

  /** Recebe os eventos de cada jogada (som, animação, avisos). Retorna a função de cancelar. */
  onEvents(listener: EventListener): () => void {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  }

  /** Sorteia e salva o andamento do ciclo, que continua na próxima visita. */
  #draw(language: WordLanguage): string {
    let bag = this.#bags.get(language);
    if (!bag) {
      bag = new WordBag(WORD_LISTS[language], this.#rng, persisted.data.wordBags?.[language]);
      this.#bags.set(language, bag);
    }
    const word = bag.next();
    const state = bag.state;
    persisted.update((data) => ({ ...data, wordBags: { ...data.wordBags, [language]: state } }));
    return word;
  }

  #commit(session: Session, events: readonly GameEvent[] = []): void {
    if (session === this.session && events.length === 0) return;
    this.session = session;

    // Só a palavra em andamento é retomável; ao terminar, ficam o streak e o recorde.
    const playing = roundStatus(session.round) === 'playing';
    records.save(session.difficulty, { best: session.best, streak: session.streak });
    persisted.update((data) => ({ ...data, activeSession: playing ? session : undefined }));

    if (events.length > 0) for (const listener of this.#listeners) listener(events);
  }
}

export const game = new GameStore();
