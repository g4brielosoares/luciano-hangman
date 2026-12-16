<script lang="ts">
  import { navigation } from '../../app/navigation.svelte';
  import { i18n } from '../../i18n/i18n.svelte';
  import { game } from '../../stores/game.svelte';
  import { records } from '../../stores/records.svelte';
  import { settings } from '../../stores/settings.svelte';
  import { feedback } from '../../services/feedback.svelte';
  import { toasts } from '../../ui/toasts.svelte';
  import Button from '../../ui/Button.svelte';
  import Kbd from '../../ui/Kbd.svelte';
  import Logo from '../../ui/Logo.svelte';
  import Stat from '../../ui/Stat.svelte';
  import Screen from '../../ui/Screen.svelte';
  import QuitDialog from '../game/QuitDialog.svelte';
  import LucianoPop from './LucianoPop.svelte';

  let quitOpen = $state(false);
  const t = $derived(i18n.t.home);

  function play() {
    // Começar outro jogo abandona a palavra em andamento: pede confirmação.
    if (game.hasRoundInProgress) quitOpen = true;
    else navigation.go('setup');
  }

  // ── Easter egg: 22 cliques no título ligam (ou desligam) o modo Luciano Hang. ──
  /** Cliques para virar o modo. */
  const TOGGLE_AT = 22;
  /** A partir deste clique o rosto surge onde se clica. */
  const FACE_FROM = 10;
  const FACE_MIN = 28;
  const FACE_MAX = 71;

  let clicks = $state(0);

  /**
   * Tamanho do rosto que surge a cada clique. Desligado, ele aparece no 10º clique no título
   * e cresce até o 22º. Ligado, todo clique na tela inicial mostra o rosto grande, que
   * encolhe a cada clique no título, até sumir antes de desligar.
   */
  const faceSize = $derived.by(() => {
    const span = TOGGLE_AT - FACE_FROM;
    const grown = settings.current.lucianoMode ? span - clicks : clicks - FACE_FROM;
    if (grown < 0) return 0;
    return Math.round(FACE_MIN + ((FACE_MAX - FACE_MIN) * Math.min(grown, span)) / span);
  });

  function countClick() {
    clicks++;
    if (clicks < TOGGLE_AT) {
      feedback.easterEgg(clicks, null);
      return;
    }
    clicks = 0;
    const on = !settings.current.lucianoMode;
    settings.update({ lucianoMode: on });
    feedback.easterEgg(TOGGLE_AT, on ? 'on' : 'off');
    toasts.show(on ? t.lucianoOn : t.lucianoOff, on ? 'highlight' : 'info');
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
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <!-- Segredo de propósito: só o clique do mouse ou o toque contam, sem foco nem aviso.
           O mousedown não leva o foco: o Jogar continua focado e o Enter segue valendo. -->
      <div class="secret" onclick={countClick} onmousedown={(event) => event.preventDefault()}>
        <Logo heading wave pun={settings.current.lucianoMode} />
      </div>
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
<LucianoPop size={faceSize} />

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

  /* Sem seleção de texto: os cliques repetidos no título selecionariam as letras. */
  .secret {
    user-select: none;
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
