<script lang="ts">
  interface Props {
    /** Total de corações. */
    total: number;
    /** Corações ainda inteiros; os demais aparecem partidos e cinzas. */
    value: number;
    label: string;
  }

  let { total, value, label }: Props = $props();

  // Coração inteiro e as duas metades da rachadura em zigue-zague, que só aparecem ao quebrar.
  const WHOLE =
    'M12 20.5C7 17 2.5 13.5 2.5 8.5A4.75 4.75 0 0 1 12 6.4A4.75 4.75 0 0 1 21.5 8.5C21.5 13.5 17 17 12 20.5Z';
  // A metade direita percorre a mesma rachadura de baixo para cima.
  const LEFT = 'M12 20.5C7 17 2.5 13.5 2.5 8.5A4.75 4.75 0 0 1 12 6.4L13.2 10 10.8 13.2 13 16.4Z';
  const RIGHT =
    'M12 6.4A4.75 4.75 0 0 1 21.5 8.5C21.5 13.5 17 17 12 20.5L13 16.4 10.8 13.2 13.2 10Z';
</script>

<div
  class="hearts"
  role="meter"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={total}
  aria-valuenow={value}
>
  {#each { length: total }, i (i)}
    <svg
      class="heart"
      viewBox="0 0 24 22"
      aria-hidden="true"
      data-lost={i >= value}
      data-last={value === 1 && i === 0}
    >
      <path class="whole" d={WHOLE} />
      <path class="half left" d={LEFT} />
      <path class="half right" d={RIGHT} />
      <path class="shine" d="M5.6 8.6a2.6 2.6 0 0 1 2.3-2.2" />
    </svg>
  {/each}
</div>

<style>
  .hearts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    justify-content: center;
  }

  .heart {
    inline-size: var(--heart-size, var(--space-6));
    overflow: visible;
  }

  .whole,
  .half {
    stroke-width: 1.6;
    stroke-linejoin: round;
  }

  .whole {
    fill: var(--color-life);
    stroke: var(--color-border);
  }

  .half {
    opacity: 0;
    fill: var(--color-life-lost);
    stroke: var(--color-life-lost-edge);
    transform-box: view-box;
    transform-origin: 12px 20.5px;
    transition: transform var(--dur-base) var(--ease-bounce);
  }

  .shine {
    fill: none;
    stroke: var(--color-surface);
    stroke-width: 1.6;
    stroke-linecap: round;
    transition: opacity var(--dur-fast) var(--ease-out);
  }

  /* Vida perdida: o coração parte ao meio e perde a cor. */
  [data-lost='true'] .whole,
  [data-lost='true'] .shine {
    opacity: 0;
  }

  [data-lost='true'] .half {
    opacity: 1;
  }

  [data-lost='true'] .left {
    transform: translate(-1px, 0.5px) rotate(-9deg);
  }

  [data-lost='true'] .right {
    transform: translate(1px, 0.5px) rotate(9deg);
  }

  /* Última vida: bate como um coração. */
  [data-last='true'] {
    animation: beat var(--dur-pulse) var(--ease-out) infinite;
  }

  @keyframes beat {
    15% {
      transform: scale(1.18);
    }

    30% {
      transform: scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-last='true'] {
      animation: none;
    }
  }
</style>
