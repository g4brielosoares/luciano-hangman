<script lang="ts">
  import { onMount } from 'svelte';
  import { toLetter } from '../../domain/letters';
  import { wrongLetters } from '../../domain/round';
  import type { GameEvent, Letter } from '../../domain/types';
  import { hasOpenDialog, isPlainKey } from '../../actions/keyboard';
  import { shake } from '../../actions/shake';
  import { feedback } from '../../services/feedback.svelte';
  import { navigation } from '../../app/navigation.svelte';
  import { i18n } from '../../i18n/i18n.svelte';
  import { wordLanguageFor } from '../../i18n/locale';
  import { game } from '../../stores/game.svelte';
  import { settings } from '../../stores/settings.svelte';
  import CrtScreen from '../../ui/CrtScreen.svelte';
  import Screen from '../../ui/Screen.svelte';
  import { toasts } from '../../ui/toasts.svelte';
  import HangmanFigure from './HangmanFigure.svelte';
  import Hud from './Hud.svelte';
  import PauseDialog from './PauseDialog.svelte';
  import QuitDialog from './QuitDialog.svelte';
  import ResultDialog from './ResultDialog.svelte';
  import type { RoundOutcome } from './types';
  import VirtualKeyboard from './VirtualKeyboard.svelte';
  import WordDisplay from './WordDisplay.svelte';
  import WrongLetters from './WrongLetters.svelte';

  /** Tempo para a última letra virar antes do resultado aparecer. */
  const RESULT_DELAY_MS = 700;
  const PRESS_FLASH_MS = 120;

  let pauseOpen = $state(false);
  let quitOpen = $state(false);
  let resultOpen = $state(false);
  let outcome = $state<RoundOutcome | null>(null);
  let pressed = $state<Letter | null>(null);
  let announcement = $state('');
  /** Esc começou a ser pressionado sem diálogo aberto (ver onkeyup). */
  let escapeArmed = false;

  const session = $derived(game.session);

  function guess(letter: Letter) {
    game.play({ type: 'guess', letter });
  }

  function hint() {
    game.play({ type: 'hint' });
  }

  function flash(letter: Letter) {
    pressed = letter;
    setTimeout(() => {
      if (pressed === letter) pressed = null;
    }, PRESS_FLASH_MS);
  }

  /** Avisos visuais e para leitores de tela; som e vibração ficam com o feedback. */
  function handleEvents(events: readonly GameEvent[]) {
    const t = i18n.t.game;
    for (const event of events) {
      switch (event.type) {
        case 'letter-revealed':
          announcement = t.announce.revealed(event.letter, event.positions.length);
          break;
        case 'letter-missed':
          announcement = t.announce.missed(event.letter, event.attemptsLeft);
          break;
        case 'hint-used':
          announcement = t.announce.hint(event.letter);
          break;
        case 'letter-repeated':
          toasts.show(t.repeated(event.letter));
          break;
        case 'hint-unavailable':
          toasts.show(t.noHints, 'danger');
          break;
        case 'round-won':
        case 'round-lost':
          outcome = event;
          setTimeout(() => (resultOpen = true), RESULT_DELAY_MS);
          break;
      }
    }
  }

  function next() {
    resultOpen = false;
    outcome = null;
    feedback.reset();
    // Trocar o idioma no meio da palavra só vale a partir da próxima.
    game.next(wordLanguageFor(settings.current.locale));
  }

  function toMenu() {
    resultOpen = false;
    game.end();
    navigation.go('home');
  }

  function confirmQuit() {
    quitOpen = false;
    pauseOpen = false;
    game.forfeit();
  }

  function onkeydown(event: KeyboardEvent) {
    // Durante a transição, a tela que sai não responde.
    if (navigation.screen !== 'game') return;
    if (event.key === 'Escape') escapeArmed = !hasOpenDialog();
    if (event.defaultPrevented || !isPlainKey(event) || hasOpenDialog()) return;
    if (game.status !== 'playing') return;
    if (event.key === '?') {
      event.preventDefault();
      hint();
      return;
    }
    const letter = event.key.length === 1 ? toLetter(event.key) : null;
    if (letter) {
      event.preventDefault();
      flash(letter);
      guess(letter);
    }
  }

  // Esc pausa ao SOLTAR a tecla: abrindo no keydown, o Chrome entrega o mesmo Esc ao
  // diálogo recém-aberto, que fecharia na hora. E só se o Esc não tiver fechado um diálogo.
  function onkeyup(event: KeyboardEvent) {
    if (event.key !== 'Escape' || !escapeArmed) return;
    escapeArmed = false;
    if (!isPlainKey(event) || hasOpenDialog()) return;
    feedback.ui('confirm');
    pauseOpen = true;
  }

  onMount(() => {
    const stopEvents = game.onEvents(handleEvents);
    // "Voltar" do navegador durante a palavra pausa em vez de sair.
    const stopBack = navigation.interceptBack(() => {
      if (game.status !== 'playing') return false;
      pauseOpen = true;
      return true;
    });
    return () => {
      stopEvents();
      stopBack();
    };
  });
</script>

<svelte:window {onkeydown} {onkeyup} />

{#if session}
  <Screen layout="fill">
    {#snippet header()}
      <Hud
        {session}
        hints={game.hints}
        attemptsLeft={game.attemptsLeft}
        onpause={() => (pauseOpen = true)}
      />
    {/snippet}

    <div class="board" data-lost={game.status === 'lost'}>
      <div class="stage" use:shake={feedback.shake}>
        <CrtScreen>
          <HangmanFigure
            attemptsLeft={game.attemptsLeft}
            won={game.status === 'won'}
            luciano={settings.current.lucianoMode}
          />
        </CrtScreen>
      </div>
      <div class="play">
        <div class="clue">
          <WordDisplay round={session.round} />
          <WrongLetters letters={wrongLetters(session.round)} />
        </div>
        <VirtualKeyboard
          round={session.round}
          hints={game.hints}
          {pressed}
          onguess={guess}
          onhint={hint}
        />
      </div>
    </div>
    <!-- Dentro da tela: fora dela, o aviso ficaria abaixo da página e criaria rolagem. -->
    <p class="sr-only" aria-live="polite">{announcement}</p>
  </Screen>

  <PauseDialog
    bind:open={pauseOpen}
    onoptions={() => navigation.open('options')}
    onquit={() => (quitOpen = true)}
  />
  <QuitDialog bind:open={quitOpen} onconfirm={confirmQuit} />
  {#if outcome}
    <ResultDialog bind:open={resultOpen} {session} {outcome} onnext={next} onmenu={toMenu} />
  {/if}
{/if}

<style>
  /*
   * Coluna única (celular em pé): todos os blocos separados pelo mesmo espaço e a tela do
   * boneco crescendo para ocupar toda a altura que sobra.
   */
  .board {
    display: grid;
    grid-template-rows: minmax(0, 1fr) auto;
    gap: var(--space-4);
    transition: filter var(--dur-slow) var(--ease-out);
  }

  /* Derrota: o tabuleiro perde cor. */
  .board[data-lost='true'] {
    filter: saturate(0.35);
  }

  /*
   * Largura até a da coluna; altura toda a disponível (quadrada quando a altura é o limite).
   * O respiro embaixo compensa a sombra dura da tela, para o espaço visível ficar igual.
   */
  .stage {
    --crt-size: min(100cqi, 100cqb);
    --crt-block-size: 100cqb;

    /* A forca é uma cena noturna: vidro escuro, linhas pretas e reflexo mais fraco. */
    --crt-screen: var(--night-sky);
    --crt-scanline: var(--night-scanline);
    --texture-glare: var(--night-glare);
    --crt-glow: var(--night-glow);

    display: grid;
    place-items: center;
    padding-block-end: var(--depth-lg);
    container-type: size;
  }

  .play,
  .clue {
    display: grid;
    gap: var(--space-4);
  }

  /* Compensa a sombra das teclas: o espaço até a borda de baixo fica igual ao de cima. */
  .play {
    padding-block-end: var(--depth-sm);
    container-type: inline-size;
  }

  /* Telas largas ou deitadas: boneco à esquerda, palavra e teclado à direita, no centro vertical. */
  @media (width >= 56rem), (orientation: landscape) and (height < 32rem) {
    .board {
      grid-template-rows: none;
      grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
      gap: var(--space-8);
      align-content: center;
      align-items: center;
    }

    .stage {
      --crt-size: min(clamp(12rem, 55dvh, 26rem), 100cqi);
      --crt-block-size: auto;

      place-items: normal;
      justify-items: center;
      padding-block-end: 0;
      container-type: inline-size;
    }

    .play {
      align-content: start;
      padding-block-end: 0;
    }
  }

  /* Celular deitado: pouca altura, então menos espaço entre palavra e teclado. */
  @media (orientation: landscape) and (height < 32rem) {
    .play,
    .clue {
      gap: var(--space-2);
    }
  }

  /* Celular deitado bem baixo: letras e teclas menores para tudo caber sem rolar. */
  @media (orientation: landscape) and (height < 24rem) {
    .play {
      --tile-max: var(--space-8);
      --key-size: var(--space-8);
    }
  }
</style>
