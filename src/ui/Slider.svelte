<script lang="ts">
  import type { HTMLInputAttributes } from 'svelte/elements';
  import { feedback } from '../services/feedback.svelte';

  interface Props extends Omit<HTMLInputAttributes, 'value' | 'type'> {
    label: string;
    value: number;
    min?: number;
    max?: number;
    step?: number;
  }

  let { label, value = $bindable(), min = 0, max = 1, step = 0.05, ...rest }: Props = $props();
  const percent = $derived(((value - min) / (max - min)) * 100);
</script>

<label class="slider">
  <span class="label">{label}</span>
  <input
    type="range"
    {min}
    {max}
    {step}
    bind:value
    style:--percent="{percent}%"
    oninput={() => feedback.ui('navigate')}
    {...rest}
  />
</label>

<style>
  .slider {
    display: grid;
    gap: var(--space-2);
  }

  .label {
    font-weight: var(--weight-extrabold);
  }

  input {
    /* Centraliza o botão (2rem) na trilha (1rem + bordas) no WebKit. */
    --thumb-offset: calc(var(--space-3) * -1);

    inline-size: 100%;
    block-size: var(--space-5);
    margin: 0;
    appearance: none;
    cursor: pointer;
    background: none;
  }

  input::-webkit-slider-runnable-track {
    block-size: var(--space-4);
    background-color: var(--color-surface-sunken);
    background-image: linear-gradient(
      to right,
      var(--color-primary) var(--percent),
      var(--color-surface-sunken) var(--percent)
    );
    border: var(--border-thick);
    border-radius: var(--radius-pill);
  }

  input::-moz-range-track {
    block-size: var(--space-3);
    background-color: var(--color-surface-sunken);
    background-image: linear-gradient(
      to right,
      var(--color-primary) var(--percent),
      var(--color-surface-sunken) var(--percent)
    );
    border: var(--border-thick);
    border-radius: var(--radius-pill);
  }

  input::-webkit-slider-thumb {
    inline-size: var(--space-8);
    block-size: var(--space-8);
    margin-block-start: var(--thumb-offset);
    appearance: none;
    background-color: var(--color-surface);
    background-image: var(--texture-gloss);
    border: var(--border-thick);
    border-radius: var(--radius-pill);
    box-shadow: var(--shadow-hard-sm);
  }

  input::-moz-range-thumb {
    inline-size: var(--space-6);
    block-size: var(--space-6);
    background-color: var(--color-surface);
    border: var(--border-thick);
    border-radius: var(--radius-pill);
    box-shadow: var(--shadow-hard-sm);
  }
</style>
