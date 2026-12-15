<script lang="ts">
  import type { HTMLButtonAttributes } from 'svelte/elements';
  import Icon from './Icon.svelte';
  import type { IconName } from './icons';
  import type { Variant } from './variants';

  interface Props extends HTMLButtonAttributes {
    icon: IconName;
    /** Nome da ação: vira aria-label e dica ao passar o mouse. Obrigatório. */
    label: string;
    variant?: Exclude<Variant, 'ghost'>;
  }

  let { icon, label, variant = 'secondary', type = 'button', ...rest }: Props = $props();
</script>

<button
  {type}
  class="raised icon-button"
  data-variant={variant}
  aria-label={label}
  title={label}
  {...rest}
>
  <Icon name={icon} />
</button>

<style>
  .icon-button {
    display: inline-grid;
    place-items: center;
    inline-size: var(--tap-min);
    block-size: var(--tap-min);
    padding: 0;
    font-size: var(--text-lg);
  }

  [data-variant='primary'] {
    --raised-fill: var(--color-primary);
  }

  [data-variant='secondary'] {
    --raised-fill: var(--color-surface);
    --raised-fill-hover: var(--green-100);
  }

  [data-variant='highlight'] {
    --raised-fill: var(--color-highlight);
  }

  [data-variant='danger'] {
    --raised-fill: var(--color-danger);
  }
</style>
