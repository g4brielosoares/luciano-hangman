<script lang="ts">
  import { toLetter } from '../../domain/letters';
  import type { Letter, Round } from '../../domain/types';
  import { i18n } from '../../i18n/i18n.svelte';
  import Button from '../../ui/Button.svelte';
  import KeyCap from '../../ui/KeyCap.svelte';
  import { feedback } from '../../services/feedback.svelte';
  import type { KeyState } from '../../ui/types';

  interface Props {
    round: Round;
    hints: number;
    /** Letra cuja tecla física está sendo apertada (realce visual). */
    pressed: Letter | null;
    onguess: (letter: Letter) => void;
    onhint: () => void;
  }

  let { round, hints, pressed, onguess, onhint }: Props = $props();

  const ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((row) =>
    [...row].map((char) => toLetter(char) as Letter),
  );

  function stateOf(letter: Letter): KeyState {
    if (!round.guessed.includes(letter)) return 'idle';
    return round.key.includes(letter) ? 'correct' : 'wrong';
  }

  function labelOf(letter: Letter, state: KeyState): string {
    if (state === 'idle') return letter;
    return i18n.t.game.keyState[state](letter);
  }
</script>

<div class="keyboard" role="group" aria-label={i18n.t.game.keyboard}>
  {#each ROWS as row, r (r)}
    <div class="row" data-row={r}>
      {#if r === 2}
        <div class="hint">
          <Button
            variant="highlight"
            icon="hint"
            block
            aria-disabled={hints === 0}
            aria-keyshortcuts="?"
            sound="none"
            onclick={onhint}
          >
            <span class="hint-label">{i18n.t.game.useHint}</span>
            <span class="hint-count">{hints}</span>
          </Button>
        </div>
      {/if}
      {#each row as letter (letter)}
        {@const state = stateOf(letter)}
        <KeyCap
          {letter}
          {state}
          label={labelOf(letter, state)}
          pressed={pressed === letter}
          wiggle={feedback.wiggle.letter === letter ? feedback.wiggle.count : 0}
          onclick={() => onguess(letter)}
        />
      {/each}
    </div>
  {/each}
</div>

<style>
  .keyboard {
    display: grid;
    gap: var(--space-2);
    inline-size: 100%;
    max-inline-size: 40rem;
    margin-inline: auto;
  }

  /* Grade de 20 meias-colunas: cada tecla ocupa 2, a fileira do meio começa deslocada. */
  .row {
    display: grid;
    grid-template-columns: repeat(20, minmax(0, 1fr));
    gap: var(--space-1) var(--space-1);
  }

  .row > :global(*) {
    grid-column: span 2;
  }

  .row[data-row='1'] > :global(:first-child) {
    grid-column: 2 / span 2;
  }

  .row > .hint {
    grid-column: span 6;
  }

  .hint :global(.button) {
    block-size: 100%;
    padding-inline: var(--space-2);
  }

  .hint-count {
    display: none;
  }

  /* Em telas estreitas o botão de dica mostra só o ícone e o saldo. */
  @container (width < 26rem) {
    .hint-label {
      display: none;
    }

    .hint-count {
      display: inline;
    }
  }
</style>
