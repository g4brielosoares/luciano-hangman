<script lang="ts">
  import { ICONS, type IconName } from './icons';

  let { name }: { name: IconName } = $props();
  const icon = $derived<{ d: string; fill?: boolean }>(ICONS[name]);
</script>

<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" data-fill={icon.fill ?? false}>
  <path d={icon.d} />
</svg>

<style>
  .icon {
    flex: none;
    inline-size: 1.25em;
    block-size: 1.25em;
    fill: none;
    stroke: currentcolor;
    stroke-width: var(--icon-stroke);
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .icon[data-fill='true'] {
    fill: currentcolor;
  }
</style>
