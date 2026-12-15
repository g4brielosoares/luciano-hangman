<script lang="ts" generics="T extends string">
  import type { Snippet } from 'svelte';
  import { feedback } from '../services/feedback.svelte';
  import type { Option } from './types';

  interface Props {
    legend: string;
    name: string;
    options: readonly Option<T>[];
    value: T;
    /** Conteúdo extra no cartão (ex.: recorde da dificuldade). */
    extra?: Snippet<[Option<T>]> | undefined;
  }

  let { legend, name, options, value = $bindable(), extra }: Props = $props();
</script>

<!-- Rádios nativos: setas, Tab e leitores de tela funcionam sem código extra. -->
<fieldset class="group">
  <legend class="legend">{legend}</legend>
  <div class="options">
    {#each options as option (option.value)}
      <label class="raised option">
        <input
          class="sr-only"
          type="radio"
          {name}
          value={option.value}
          bind:group={value}
          onchange={() => feedback.ui('navigate')}
        />
        <span class="title">{option.title}</span>
        {#if option.detail}<span class="detail">{option.detail}</span>{/if}
        {#if extra}{@render extra(option)}{/if}
      </label>
    {/each}
  </div>
</fieldset>

<style>
  .group {
    min-inline-size: 0;
    padding: 0;
    margin: 0;
    border: 0;
  }

  .legend {
    padding: 0;
    margin-block-end: var(--space-3);
    font-size: var(--text-md);
    font-weight: var(--weight-extrabold);
  }

  .options {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 11rem), 1fr));
    gap: var(--space-3);
  }

  .option {
    display: grid;
    gap: var(--space-1);
    align-content: start;
    padding: var(--space-3) var(--space-4);
    cursor: pointer;
  }

  .option:has(input:checked) {
    --raised-fill: var(--color-primary);

    transform: translateY(var(--depth-sm));
    box-shadow: var(--shadow-hard-sm);
  }

  .option:has(input:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: var(--focus-offset);
  }

  .title {
    font-size: var(--text-lg);
    font-weight: var(--weight-black);
    line-height: var(--leading-snug);
  }

  .detail {
    font-size: var(--text-sm);
    color: var(--color-text-muted);
  }

  .option:has(input:checked) .detail {
    color: var(--color-text);
  }
</style>
