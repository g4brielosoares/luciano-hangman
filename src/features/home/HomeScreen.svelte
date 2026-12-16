<script lang="ts">
  import { navigation } from '../../app/navigation.svelte';
  import { i18n } from '../../i18n/i18n.svelte';
  import { game } from '../../stores/game.svelte';
  import { records } from '../../stores/records.svelte';
  import Button from '../../ui/Button.svelte';
  import Kbd from '../../ui/Kbd.svelte';
  import Logo from '../../ui/Logo.svelte';
  import Stat from '../../ui/Stat.svelte';
  import Screen from '../../ui/Screen.svelte';
  import QuitDialog from '../game/QuitDialog.svelte';

  let quitOpen = $state(false);
  const t = $derived(i18n.t.home);

  function play() {
    // Começar outro jogo abandona a palavra em andamento: pede confirmação.
    if (game.hasRoundInProgress) quitOpen = true;
    else navigation.go('setup');
  }

  function abandonAndPlay() {
    quitOpen = false;
    game.forfeit();
    game.end();
    navigation.go('setup');
  }
</script>

<Screen>
  <div class="home">
    <div class="marquee">
      <Logo heading wave />
      <p class="tagline">{t.tagline}</p>
    </div>

    <nav class="menu">
      {#if game.hasRoundInProgress}
        <Button size="lg" icon="play" block autofocus onclick={() => navigation.go('game')}>
          {t.resume}
        </Button>
        <Button variant="secondary" block onclick={play}>{t.play}</Button>
      {:else}
        <Button size="lg" icon="play" block autofocus onclick={play}>{t.play}</Button>
      {/if}
      <div class="secondary">
        <Button variant="secondary" icon="help" block onclick={() => navigation.open('help')}>
          {t.howToPlay}
        </Button>
        <Button variant="secondary" icon="options" block onclick={() => navigation.open('options')}>
          {t.options}
        </Button>
      </div>
    </nav>

    <p class="press-start" aria-hidden="true">
      {t.pressStart.before}
      <Kbd>Enter</Kbd>
      {t.pressStart.after}
    </p>

    {#if records.best > 0}
      <Stat icon="trophy" label={t.bestStreak} value={records.best} />
    {/if}
  </div>
</Screen>

<QuitDialog bind:open={quitOpen} onconfirm={abandonAndPlay} />

<style>
  .home {
    display: grid;
    gap: var(--space-8);
    justify-items: center;
    inline-size: 100%;
    max-inline-size: 34rem;
    text-align: center;
  }

  .marquee {
    display: grid;
    gap: var(--space-2);
    justify-items: center;
  }

  .tagline {
    font-size: var(--text-xl);
    font-weight: var(--weight-extrabold);
  }

  .menu {
    display: grid;
    gap: var(--space-3);
    inline-size: min(100%, 22rem);
  }

  .secondary {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: var(--space-3);
  }

  /* O "press start" do fliperama: só para quem tem teclado físico. */
  .press-start {
    display: none;
    font-size: var(--text-sm);
    font-weight: var(--weight-extrabold);
    color: var(--color-text-muted);
    animation: blink var(--dur-pulse) var(--ease-blink) infinite;
  }

  @media (hover: hover) and (pointer: fine) {
    .press-start {
      display: block;
    }
  }

  @keyframes blink {
    50% {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .press-start {
      animation: none;
    }
  }
</style>
