<script lang="ts">
  import { DIFFICULTIES, DIFFICULTY_IDS } from '../../domain/rules';
  import type { DifficultyId, WordLanguage } from '../../domain/types';
  import { hasOpenDialog, isInteractiveTarget, isPlainKey } from '../../actions/keyboard';
  import { navigation } from '../../app/navigation.svelte';
  import { feedback } from '../../services/feedback.svelte';
  import { i18n, LANGUAGE_NAMES } from '../../i18n/i18n.svelte';
  import { game } from '../../stores/game.svelte';
  import { records } from '../../stores/records.svelte';
  import { settings } from '../../stores/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import OptionGroup from '../../ui/OptionGroup.svelte';
  import Panel from '../../ui/Panel.svelte';
  import Screen from '../../ui/Screen.svelte';

  // Últimas escolhas pré-selecionadas: quem volta joga com um Enter.
  let wordLanguage = $state<WordLanguage>(settings.current.wordLanguage);
  let difficulty = $state<DifficultyId>(settings.current.difficulty);

  const t = $derived(i18n.t.setup);

  const languageOptions = (['pt', 'en'] as const).map((value) => ({
    value,
    title: LANGUAGE_NAMES[value],
  }));

  const difficultyOptions = $derived(
    DIFFICULTY_IDS.map((id) => ({
      value: id,
      title: t.difficulties[id],
      detail: `${t.attempts(DIFFICULTIES[id].attempts)}, ${t.hints(DIFFICULTIES[id].hints)}`,
    })),
  );

  function start() {
    settings.update({ wordLanguage, difficulty });
    game.start(wordLanguage, difficulty);
    navigation.go('game');
  }

  function onkeydown(event: KeyboardEvent) {
    if (navigation.screen !== 'setup' || !isPlainKey(event) || hasOpenDialog()) return;
    // Atalhos tocam o mesmo som do botão que representam.
    if (event.key === 'Escape') {
      feedback.ui('back');
      navigation.back();
    }
    // Enter em qualquer lugar começa, menos num botão (que já trata o próprio Enter).
    if (
      event.key === 'Enter' &&
      !(isInteractiveTarget(event.target) && event.target instanceof HTMLButtonElement)
    ) {
      event.preventDefault();
      feedback.ui('confirm');
      start();
    }
  }
</script>

<svelte:window {onkeydown} />

<Screen>
  {#snippet header()}
    <div class="header">
      <Button variant="ghost" icon="back" shortcut="Esc" onclick={() => navigation.back()}>
        {i18n.t.common.back}
      </Button>
    </div>
  {/snippet}

  <div class="setup">
    <h1 class="title">{t.title}</h1>
    <Panel padding="lg">
      <div class="groups">
        <OptionGroup
          legend={t.wordLanguage}
          name="word-language"
          options={languageOptions}
          bind:value={wordLanguage}
        />
        <OptionGroup
          legend={t.difficulty}
          name="difficulty"
          options={difficultyOptions}
          bind:value={difficulty}
        >
          {#snippet extra(option)}
            {@const best = records.get(option.value).best}
            {#if best > 0}<span class="record">{t.record(best)}</span>{/if}
          {/snippet}
        </OptionGroup>
      </div>
    </Panel>
    <Button size="lg" icon="play" shortcut="Enter" block autofocus onclick={start}>
      {t.start}
    </Button>
  </div>
</Screen>

<style>
  .header {
    display: flex;
  }

  .setup {
    display: grid;
    gap: var(--space-6);
    inline-size: 100%;
    max-inline-size: 44rem;
  }

  .title {
    font-size: var(--text-3xl);
  }

  .groups {
    display: grid;
    gap: var(--space-8);
  }

  .record {
    font-size: var(--text-xs);
    font-weight: var(--weight-extrabold);
  }
</style>
