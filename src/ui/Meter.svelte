<script lang="ts">
  interface Props {
    /** Número de segmentos. */
    total: number;
    /** Valor atual; a parte fracionária enche parcialmente o próximo segmento. */
    value: number;
    label: string;
    tone?: 'primary' | 'danger' | 'highlight';
    /** Pulsa para chamar atenção (ex.: última tentativa). */
    urgent?: boolean;
  }

  let { total, value, label, tone = 'primary', urgent = false }: Props = $props();
  const fills = $derived(
    Array.from({ length: total }, (_, i) => Math.min(Math.max(value - i, 0), 1)),
  );
</script>

<div
  class="meter"
  role="meter"
  aria-label={label}
  aria-valuemin={0}
  aria-valuemax={total}
  aria-valuenow={value}
  data-tone={tone}
  data-urgent={urgent}
>
  {#each fills as fill, i (i)}
    <span class="segment" style:--fill={fill}></span>
  {/each}
</div>

<style>
  .meter {
    --meter-fill: var(--color-primary);

    display: flex;
    gap: var(--space-1);
  }

  [data-tone='danger'] {
    --meter-fill: var(--color-danger);
  }

  [data-tone='highlight'] {
    --meter-fill: var(--color-highlight);
  }

  .segment {
    position: relative;
    flex: 1;
    min-inline-size: var(--space-3);
    block-size: var(--space-4);
    overflow: hidden;
    background-color: var(--color-surface-sunken);
    border: var(--border-width) solid var(--color-border);
    border-radius: var(--radius-sm);
  }

  .segment::after {
    position: absolute;
    inset: 0;
    content: '';
    background-color: var(--meter-fill);
    background-image: var(--texture-gloss);
    transform: scaleX(var(--fill));
    transform-origin: left;
    transition: transform var(--dur-slow) var(--ease-out);
  }

  [data-urgent='true'] {
    animation: pulse var(--dur-pulse) var(--ease-out) infinite;
  }

  @keyframes pulse {
    50% {
      transform: scale(1.04);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    [data-urgent='true'] {
      animation: none;
    }
  }
</style>
