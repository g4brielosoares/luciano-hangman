import { storage, type SaveData } from '../services/storage';

/**
 * Tudo o que é salvo, num único lugar reativo. Os outros stores leem daqui e
 * gravam por `update`, que persiste em seguida.
 */
class Persisted {
  data = $state<SaveData>(storage.load());

  update(change: (data: SaveData) => SaveData): void {
    this.data = change($state.snapshot(this.data) as SaveData);
    storage.save(this.data);
  }
}

export const persisted = new Persisted();
