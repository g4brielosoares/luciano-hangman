<script lang="ts">
  import { Tween } from 'svelte/motion';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon: IconName;
    label: string;
    value: string | number;
  }

  let { icon, label, value }: Props = $props();

  // Números contam até o valor novo; respeita "reduzir movimento" (Tween já checa).
  const tween = Tween.of(() => (typeof value === 'number' ? value : 0), { duration: 400 });
  const shown = $derived(typeof value === 'number' ? Math.round(tween.current) : value);
</script>

<div class="stat">
  <span class="value"><Icon name={icon} />{shown}</span>
  <span class="label">{label}</span>
</div>

<style>
  .stat {
    display: grid;
    justify-items: center;
    line-height: var(--leading-tight);
  }

  .value {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    font-size: var(--text-xl);
    font-weight: var(--weight-black);
    font-variant-numeric: tabular-nums;
  }

  .label {
    font-size: var(--text-xs);
    color: var(--color-text-muted);
  }
</style>
