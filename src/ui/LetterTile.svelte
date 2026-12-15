<script lang="ts">
  import type { TileState } from './types';

  interface Props {
    char: string;
    state: TileState;
    /** Posição na palavra: escalona a animação de revelação. */
    index?: number;
    hiddenLabel: string;
  }

  let { char, state, index = 0, hiddenLabel }: Props = $props();
  const visible = $derived(state !== 'hidden');
</script>

<span class="tile" data-state={state} style:--i={index}>
  {#if visible}
    <span class="face" aria-hidden="true">{char}</span>
    <span class="sr-only">{char}</span>
  {:else}
    <span class="sr-only">{hiddenLabel}</span>
  {/if}
</span>

<style>
  .tile {
    --tile-font: calc(var(--tile-size, 3rem) * 0.6);

    display: grid;
    place-items: center;
    inline-size: var(--tile-size, 3rem);
    block-size: calc(var(--tile-size, 3rem) * 1.2);
    perspective: 20rem;
  }

  .face {
    display: grid;
    place-items: center;
    inline-size: 100%;
    block-size: 100%;
    font-size: var(--tile-font);
    font-weight: var(--weight-black);
    line-height: var(--leading-tight);
    background-color: var(--color-surface);
    background-image: var(--texture-gloss);
    border: var(--border-thick);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-hard-sm);
    animation: flip-in var(--dur-slow) var(--ease-bounce) both;
    animation-delay: calc(var(--i) * 60ms);
  }

  /* Letra escondida: o verso do bloco, listrado como o logo; vira para mostrar a letra. */
  [data-state='hidden'] {
    background-color: var(--color-tile-back);
    background-image: var(--texture-gloss), var(--texture-stripes);
    border: var(--border-thick);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-hard-sm);
  }

  [data-state='hinted'] .face {
    background-color: var(--color-highlight);
  }

  /* Dica: um anel dourado se expande a partir do bloco. */
  [data-state='hinted'] {
    position: relative;
  }

  [data-state='hinted']::after {
    position: absolute;
    inset: 0;
    pointer-events: none;
    content: '';
    border: var(--border-width) solid var(--color-highlight);
    border-radius: var(--radius-md);
    opacity: 0;
    animation: sparkle var(--dur-slow) var(--ease-out) var(--dur-base);
  }

  @keyframes sparkle {
    from {
      opacity: 1;
      transform: scale(1);
    }

    to {
      opacity: 0;
      transform: scale(1.6);
    }
  }

  [data-state='missed'] .face {
    color: var(--color-text-muted);
    background-color: var(--color-danger-soft);
    box-shadow: var(--shadow-none);
    animation-name: fade-in;
  }

  [data-state='symbol'] .face {
    background: none;
    border-color: transparent;
    box-shadow: var(--shadow-none);
    animation: none;
  }

  @keyframes flip-in {
    from {
      opacity: 0;
      transform: rotateX(-90deg);
    }

    to {
      opacity: 1;
      transform: rotateX(0);
    }
  }

  @keyframes fade-in {
    from {
      opacity: 0;
    }
  }
</style>
