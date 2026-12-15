<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    /** "crt" é a tela clara do boneco; "dots" é o padrão dos painéis. */
    texture?: 'plain' | 'dots' | 'crt';
    tone?: 'surface' | 'primary' | 'sunken';
    padding?: 'none' | 'md' | 'lg';
    as?: 'section' | 'div' | 'header' | 'aside';
    label?: string | undefined;
    children: Snippet;
  }

  let {
    texture = 'dots',
    tone = 'surface',
    padding = 'md',
    as = 'div',
    label,
    children,
  }: Props = $props();
</script>

<svelte:element
  this={as}
  class={['panel', texture === 'dots' && 'texture-dots', texture === 'crt' && 'texture-crt']}
  data-tone={tone}
  data-padding={padding}
  aria-label={label}
>
  {@render children()}
</svelte:element>

<style>
  .panel {
    position: relative;
    background-color: var(--color-surface);
    border: var(--border-thick);
    border-radius: var(--radius-xl);
    box-shadow: var(--shadow-hard-lg);
  }

  [data-tone='primary'] {
    background-color: var(--color-primary);
  }

  [data-tone='sunken'] {
    background-color: var(--color-surface-sunken);
  }

  [data-padding='md'] {
    padding: var(--space-4);
  }

  [data-padding='lg'] {
    padding: var(--space-8);
  }
</style>
