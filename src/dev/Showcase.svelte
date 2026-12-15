<script lang="ts">
  import type { DifficultyId } from '../domain/types';
  import { i18n, syncDocumentLanguage } from '../i18n/i18n.svelte';
  import { LOCALES } from '../i18n/locale';
  import Badge from '../ui/Badge.svelte';
  import Button from '../ui/Button.svelte';
  import Dialog from '../ui/Dialog.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import KeyCap from '../ui/KeyCap.svelte';
  import Kbd from '../ui/Kbd.svelte';
  import LetterTile from '../ui/LetterTile.svelte';
  import Logo from '../ui/Logo.svelte';
  import Meter from '../ui/Meter.svelte';
  import OptionGroup from '../ui/OptionGroup.svelte';
  import Panel from '../ui/Panel.svelte';
  import Stat from '../ui/Stat.svelte';
  import ToastHost from '../ui/ToastHost.svelte';
  import { toasts } from '../ui/toasts.svelte';
  import type { KeyState, TileState } from '../ui/types';

  syncDocumentLanguage();

  let difficulty = $state<DifficultyId>('medium');
  let dialogOpen = $state(false);
  let replay = $state(0);

  const t = $derived(i18n.t);

  const keys: [string, KeyState][] = [
    ['Q', 'idle'],
    ['W', 'wrong'],
    ['E', 'correct'],
    ['R', 'idle'],
    ['T', 'wrong'],
    ['Y', 'idle'],
  ];

  const words: [string, TileState[]][] = [
    ['AVIÃO', ['revealed', 'hidden', 'hinted', 'revealed', 'hidden']],
    [
      'GUARDA-CHUVA',
      [
        'hidden',
        'revealed',
        'revealed',
        'hidden',
        'hidden',
        'revealed',
        'symbol',
        'hidden',
        'hidden',
        'revealed',
        'hidden',
        'revealed',
      ],
    ],
    ['BANANA', ['missed', 'revealed', 'missed', 'revealed', 'missed', 'revealed']],
  ];
</script>

<ToastHost />

<div class="showcase">
  <header class="top">
    <Logo heading />
    <div class="locales">
      {#each LOCALES as locale (locale)}
        <Button
          variant={i18n.locale === locale ? 'primary' : 'secondary'}
          onclick={() => i18n.setLocale(locale)}
        >
          {locale}
        </Button>
      {/each}
    </div>
  </header>

  <section>
    <h2>Botões</h2>
    <div class="row">
      <Button size="lg" icon="play" shortcut="Enter">{t.home.play}</Button>
      <Button variant="secondary" icon="help">{t.home.howToPlay}</Button>
      <Button variant="highlight" icon="hint" shortcut="?">{t.game.useHint}</Button>
      <Button variant="danger">{t.quit.confirm}</Button>
      <Button variant="ghost" icon="back">{t.common.back}</Button>
      <Button disabled>{t.setup.start}</Button>
    </div>
    <div class="row">
      <IconButton icon="pause" label={t.game.pause} />
      <IconButton icon="sound-on" label={t.options.mute} />
      <IconButton icon="sound-off" label={t.options.unmute} variant="danger" />
      <IconButton icon="globe" label={t.options.interfaceLanguage} variant="primary" />
      <span class="kbds"><Kbd>Esc</Kbd><Kbd>?</Kbd><Kbd>Enter</Kbd></span>
    </div>
  </section>

  <section>
    <h2>Teclado</h2>
    <div class="keys">
      {#each keys as [letter, state] (letter)}
        <KeyCap {letter} {state} />
      {/each}
      <KeyCap letter="U" pressed />
    </div>
  </section>

  <section>
    <div class="heading">
      <h2>Palavra</h2>
      <Button variant="ghost" onclick={() => replay++}>Repetir animação</Button>
    </div>
    {#key replay}
      {#each words as [word, states] (word)}
        <div class="word">
          {#each [...word] as char, i (i)}
            <LetterTile
              {char}
              state={states[i] ?? 'hidden'}
              index={i}
              hiddenLabel={t.game.hiddenLetter}
            />
          {/each}
        </div>
      {/each}
    {/key}
  </section>

  <section>
    <h2>Medidores e números</h2>
    <div class="meters">
      <Meter total={9} value={5} label={t.game.attemptsLeft} />
      <Meter total={7} value={1} tone="danger" urgent label={t.game.attemptsLeft} />
      <Meter total={1} value={0.42} tone="highlight" label={t.game.hintProgress(42)} />
    </div>
    <div class="row">
      <Stat icon="flame" label={t.game.streak} value={3} />
      <Stat icon="trophy" label={t.game.best} value={15} />
      <Stat icon="hint" label={t.game.hints} value={1} />
      <Badge icon="trophy">{t.result.newRecord}</Badge>
      <Badge tone="primary">{t.result.hintReward('0,42')}</Badge>
      <Badge tone="danger">{t.result.lost}</Badge>
    </div>
  </section>

  <section>
    <h2>Opções</h2>
    <OptionGroup
      legend={t.setup.difficulty}
      name="difficulty"
      bind:value={difficulty}
      options={[
        {
          value: 'easy',
          title: t.setup.difficulties.easy,
          detail: `${t.setup.attempts(9)}, ${t.setup.hints(2)}`,
        },
        {
          value: 'medium',
          title: t.setup.difficulties.medium,
          detail: `${t.setup.attempts(8)}, ${t.setup.hints(1)}`,
        },
        {
          value: 'hard',
          title: t.setup.difficulties.hard,
          detail: `${t.setup.attempts(7)}, ${t.setup.hints(0)}`,
        },
      ]}
    />
  </section>

  <section>
    <h2>Painéis</h2>
    <div class="panels">
      <Panel><p>Pontos (padrão)</p></Panel>
      <Panel texture="crt" tone="sunken" padding="lg"><p>Tela CRT do boneco</p></Panel>
      <Panel tone="primary" texture="plain"><p>Destaque</p></Panel>
    </div>
  </section>

  <section>
    <h2>Diálogo e avisos</h2>
    <div class="row">
      <Button variant="secondary" onclick={() => (dialogOpen = true)}>{t.pause.quit}</Button>
      <Button variant="secondary" onclick={() => toasts.show(t.game.repeated('K'))}>Toast</Button>
      <Button variant="secondary" onclick={() => toasts.show(t.game.noHints, 'danger')}>
        Toast de erro
      </Button>
      <Button variant="secondary" onclick={() => toasts.show(t.result.newRecord, 'highlight')}>
        Toast de destaque
      </Button>
    </div>
  </section>
</div>

<Dialog bind:open={dialogOpen} title={t.quit.title}>
  <p>{t.quit.body}</p>
  {#snippet actions()}
    <Button variant="secondary" onclick={() => (dialogOpen = false)}>{t.quit.cancel}</Button>
    <Button variant="danger" onclick={() => (dialogOpen = false)}>{t.quit.confirm}</Button>
  {/snippet}
</Dialog>

<style>
  .showcase {
    display: grid;
    gap: var(--space-10);
    max-inline-size: var(--content-max);
    padding: var(--safe-top) var(--safe-right) var(--space-16) var(--safe-left);
    margin-inline: auto;
  }

  .top {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: center;
    justify-content: space-between;
  }

  section {
    display: grid;
    gap: var(--space-4);
  }

  h2 {
    font-size: var(--text-xl);
  }

  .heading,
  .locales,
  .row,
  .kbds {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    align-items: center;
  }

  .heading {
    justify-content: space-between;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 3rem));
    gap: var(--space-2);
  }

  .word {
    --tile-size: clamp(1.6rem, 7vw, 3rem);

    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .meters {
    display: grid;
    gap: var(--space-3);
    max-inline-size: 24rem;
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
    gap: var(--space-6);
  }
</style>
