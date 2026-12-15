<script lang="ts">
  import type { Snippet } from 'svelte';

  /** Tecla física exibida como dica de atalho ("Enter", "Esc", "?"). */
  let { children }: { children: Snippet } = $props();
</script>

<kbd class="raised kbd">{@render children()}</kbd>

<style>
  .kbd {
    --raised-depth: var(--depth-sm);

    display: inline-grid;
    place-items: center;
    min-inline-size: 1.9em;
    padding: 0 var(--space-2);
    font-family: inherit;
    font-size: var(--text-xs);
    font-weight: var(--weight-extrabold);
    line-height: var(--leading-normal);
    border-radius: var(--radius-sm);
  }
</style>
