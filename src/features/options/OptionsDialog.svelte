<script lang="ts">
  import { i18n, LANGUAGE_NAMES } from '../../i18n/i18n.svelte';
  import { LOCALES, type Locale } from '../../i18n/locale';
  import { settings } from '../../stores/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import Dialog from '../../ui/Dialog.svelte';
  import OptionGroup from '../../ui/OptionGroup.svelte';
  import Slider from '../../ui/Slider.svelte';

  let { open = $bindable() }: { open: boolean } = $props();

  const LOCALE_NAMES: Record<Locale, string> = {
    'pt-BR': LANGUAGE_NAMES.pt,
    en: LANGUAGE_NAMES.en,
  };
  const t = $derived(i18n.t.options);
</script>

<Dialog bind:open title={t.title}>
  <div class="options">
    <div class="language">
      <OptionGroup
        legend={t.language}
        name="locale"
        options={LOCALES.map((locale) => ({ value: locale, title: LOCALE_NAMES[locale] }))}
        bind:value={() => settings.current.locale, (locale) => settings.update({ locale })}
      />
      <p class="note">{t.languageNote}</p>
    </div>

    <div class="sound">
      <Slider
        label={t.volume}
        disabled={settings.current.muted}
        bind:value={() => settings.current.volume, (volume) => settings.update({ volume })}
      />
      <Button
        variant={settings.current.muted ? 'danger' : 'secondary'}
        icon={settings.current.muted ? 'sound-off' : 'sound-on'}
        aria-pressed={settings.current.muted}
        onclick={() => settings.update({ muted: !settings.current.muted })}
      >
        {settings.current.muted ? t.unmute : t.mute}
      </Button>
    </div>
  </div>
</Dialog>

<style>
  .options {
    display: grid;
    gap: var(--space-6);
  }

  .language {
    display: grid;
    gap: var(--space-2);
  }

  .note {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .sound {
    display: grid;
    gap: var(--space-4);
    justify-items: start;
  }
</style>
