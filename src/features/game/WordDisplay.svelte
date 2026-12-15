<script lang="ts">
  import { isLetter } from '../../domain/letters';
  import { isRevealed, roundStatus } from '../../domain/round';
  import type { Round } from '../../domain/types';
  import { i18n } from '../../i18n/i18n.svelte';
  import LetterTile from '../../ui/LetterTile.svelte';
  import type { TileState } from '../../ui/types';

  let { round }: { round: Round } = $props();

  const chars = $derived([...round.word]);
  const lost = $derived(roundStatus(round) === 'lost');

  function stateOf(index: number): TileState {
    const key = round.key[index] ?? '';
    if (!isLetter(key)) return 'symbol';
    if (isRevealed(round, index)) return round.hinted.includes(key) ? 'hinted' : 'revealed';
    return lost ? 'missed' : 'hidden';
  }
</script>

<div class="word" role="group" aria-label={i18n.t.game.word} style:--letters={chars.length}>
  {#each chars as char, i (i)}
    <LetterTile {char} state={stateOf(i)} index={i} hiddenLabel={i18n.t.game.hiddenLetter} />
  {/each}
</div>

<style>
  .word {
    /* Os blocos encolhem para caber a palavra inteira numa linha (máximo ajustável por --tile-max). */
    --tile-size: min(
      var(--tile-max, 3.25rem),
      calc((100cqi - (var(--letters) - 1) * var(--space-2)) / var(--letters))
    );

    display: flex;
    gap: var(--space-2);
    justify-content: center;
  }
</style>
