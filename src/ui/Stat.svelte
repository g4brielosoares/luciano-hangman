<script lang="ts">
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon: IconName;
    label: string;
    value: string | number;
  }

  let { icon, label, value }: Props = $props();
</script>

<div class="stat">
  <span class="value"><Icon name={icon} />{value}</span>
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
