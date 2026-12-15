import { i18n } from '../i18n/i18n.svelte';
import type { Settings } from '../services/storage';
import { persisted } from './persisted.svelte';

class SettingsStore {
  get current(): Settings {
    return persisted.data.settings;
  }

  update(patch: Partial<Settings>): void {
    persisted.update((data) => ({ ...data, settings: { ...data.settings, ...patch } }));
    if (patch.locale) i18n.setLocale(patch.locale);
  }
}

export const settings = new SettingsStore();

// O idioma salvo vale desde o primeiro quadro.
i18n.setLocale(settings.current.locale);
