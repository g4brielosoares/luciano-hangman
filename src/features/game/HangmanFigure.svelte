<script lang="ts">
  import { MAX_ATTEMPTS } from '../../domain/rules';

  interface Props {
    /** Tentativas restantes: é o estágio do desenho (9 = vazio, 0 = completo). */
    attemptsLeft: number;
  }

  let { attemptsLeft }: Props = $props();

  // As 9 partes na ordem em que aparecem, iguais ao ASCII do jogo original.
  const PARTS = [
    'M20 206H100M40 206V20', // poste
    'M40 20H132M40 58 78 20', // viga
    'M132 20V48', // corda
    'M132 48a20 20 0 1 1 0 40a20 20 0 1 1 0-40', // cabeça
    'M132 88V146', // tronco
    'M132 104l30 28', // braço direito
    'M132 104l-30 28', // braço esquerdo
    'M132 146l24 42', // perna direita
    'M132 146l-24 42', // perna esquerda
  ];

  const visibleParts = $derived(MAX_ATTEMPTS - attemptsLeft);
  const headVisible = $derived(visibleParts >= 4);
  const dead = $derived(attemptsLeft <= 0);
</script>

<svg class="figure" viewBox="0 0 220 220" aria-hidden="true" data-dead={dead}>
  {#each PARTS as d, i (i)}
    <path {d} pathLength="1" class="part" data-visible={i < visibleParts} />
  {/each}
  {#if headVisible}
    {#if dead}
      <path class="face" d="M122 62l6 6M128 62l-6 6M136 62l6 6M142 62l-6 6" />
    {:else}
      <path class="face" d="M125 66h.01M139 66h.01" />
    {/if}
  {/if}
</svg>

<style>
  .figure {
    inline-size: 100%;
    block-size: 100%;
    overflow: visible;
    filter: drop-shadow(0 var(--depth-sm) 0 var(--green-300));
  }

  .part,
  .face {
    fill: none;
    stroke: var(--ink);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .part {
    stroke-width: 8;
    stroke-dasharray: 1;
    stroke-dashoffset: 1;
    transition: stroke-dashoffset var(--dur-slow) var(--ease-out);
  }

  .part[data-visible='true'] {
    stroke-dashoffset: 0;
  }

  .face {
    stroke-width: 5;
  }

  [data-dead='true'] {
    animation: sway var(--dur-sway) var(--ease-in-out) infinite;
    transform-origin: 60% 10%;
  }

  @keyframes sway {
    50% {
      transform: rotate(2deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-dead='true'] {
      animation: none;
    }
  }
</style>
