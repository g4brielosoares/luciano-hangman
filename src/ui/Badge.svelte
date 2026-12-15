<script lang="ts">
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    tone?: 'primary' | 'highlight' | 'danger';
    icon?: IconName | undefined;
    children: Snippet;
  }

  let { tone = 'highlight', icon, children }: Props = $props();
</script>

<span class="badge" data-tone={tone}>
  {#if icon}<Icon name={icon} />{/if}
  {@render children()}
</span>

<style>
  .badge {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    padding: var(--space-1) var(--space-3);
    font-size: var(--text-sm);
    font-weight: var(--weight-black);
    background-color: var(--color-primary);
    border: var(--border-thick);
    border-radius: var(--radius-pill);
    box-shadow: var(--shadow-hard-sm);
  }

  [data-tone='highlight'] {
    background-image: var(--texture-stripes-gold);
  }

  [data-tone='danger'] {
    background-color: var(--color-danger);
  }
</style>
