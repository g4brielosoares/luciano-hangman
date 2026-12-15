<script lang="ts">
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';

  interface Props {
    icon: IconName;
    value: number;
    /** Texto completo para leitores de tela e dica ao passar o mouse (ex.: "9 tentativas"). */
    label: string;
  }

  let { icon, value, label }: Props = $props();
</script>

<span class="count" title={label}>
  <Icon name={icon} />
  <span aria-hidden="true">{value}</span>
  <span class="sr-only">{label}</span>
</span>

<style>
  .count {
    display: inline-flex;
    gap: var(--space-1);
    align-items: center;
    font-size: var(--text-md);
    font-weight: var(--weight-black);
    font-variant-numeric: tabular-nums;
  }
</style>
