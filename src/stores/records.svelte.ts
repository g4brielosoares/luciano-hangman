import { DIFFICULTY_IDS } from '../domain/rules';
import type { DifficultyId } from '../domain/types';
import type { RecordEntry } from '../services/storage';
import { persisted } from './persisted.svelte';

class RecordsStore {
  get(difficulty: DifficultyId): RecordEntry {
    return persisted.data.records[difficulty];
  }

  /** Maior recorde entre as três dificuldades (exibido na tela de título). */
  get best(): number {
    return Math.max(...DIFFICULTY_IDS.map((id) => this.get(id).best));
  }

  save(difficulty: DifficultyId, entry: RecordEntry): void {
    const current = this.get(difficulty);
    if (current.best === entry.best && current.streak === entry.streak) return;
    persisted.update((data) => ({ ...data, records: { ...data.records, [difficulty]: entry } }));
  }
}

export const records = new RecordsStore();
