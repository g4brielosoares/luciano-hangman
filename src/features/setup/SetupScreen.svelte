<script lang="ts">
  import { DIFFICULTIES, DIFFICULTY_IDS } from '../../domain/rules';
  import type { DifficultyId } from '../../domain/types';
  import { hasOpenDialog, isInteractiveTarget, isPlainKey } from '../../actions/keyboard';
  import { navigation } from '../../app/navigation.svelte';
  import { feedback } from '../../services/feedback.svelte';
  import { i18n } from '../../i18n/i18n.svelte';
  import { wordLanguageFor } from '../../i18n/locale';
  import { game } from '../../stores/game.svelte';
  import { records } from '../../stores/records.svelte';
  import { settings } from '../../stores/settings.svelte';
  import Button from '../../ui/Button.svelte';
  import IconCount from '../../ui/IconCount.svelte';
  import OptionGroup from '../../ui/OptionGroup.svelte';
  import Panel from '../../ui/Panel.svelte';
  import Screen from '../../ui/Screen.svelte';

  // Última dificuldade pré-selecionada: quem volta joga com um Enter. O idioma das palavras
  // é o da interface e só muda nas Opções.
  let difficulty = $state<DifficultyId>(settings.current.difficulty);

  const t = $derived(i18n.t.setup);

  /** Cor de cada nível quando escolhido: sobe do verde ao vermelho com a dificuldade. */
  const DIFFICULTY_COLORS: Record<DifficultyId, string> = {
    easy: 'var(--color-primary)',
    medium: 'var(--color-highlight)',
    hard: 'var(--color-danger)',
  };

  const difficultyOptions = $derived(
    DIFFICULTY_IDS.map((id) => ({
      value: id,
      title: t.difficulties[id],
      color: DIFFICULTY_COLORS[id],
    })),
  );

  function start() {
    settings.update({ difficulty });
    game.start(wordLanguageFor(settings.current.locale), difficulty);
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
      <OptionGroup
        legend={t.difficulty}
        name="difficulty"
        options={difficultyOptions}
        bind:value={difficulty}
      >
        <!-- Vidas, dicas e recorde de cada nível, com os mesmos ícones do jogo. -->
        {#snippet extra(option)}
          {@const { attempts, hints } = DIFFICULTIES[option.value]}
          {@const best = records.get(option.value).best}
          <span class="counts">
            <IconCount icon="heart" value={attempts} label={t.attempts(attempts)} />
            <IconCount icon="hint" value={hints} label={t.hints(hints)} />
            <IconCount icon="trophy" value={best} label={t.record(best)} />
          </span>
        {/snippet}
      </OptionGroup>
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

  .counts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-block-start: var(--space-1);
  }

  /* Celular deitado: as três dificuldades lado a lado, para caber sem rolar. */
  @media (orientation: landscape) and (height < 32rem) {
    .setup {
      --option-min: 8rem;

      gap: var(--space-4);
    }

    .title {
      font-size: var(--text-2xl);
    }
  }
</style>
